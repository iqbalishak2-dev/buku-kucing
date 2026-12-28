CREATE TABLE rumah (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), kod text NOT NULL UNIQUE, dibuat timestamptz NOT NULL DEFAULT now());
CREATE TABLE ahli (user_id text PRIMARY KEY, rumah uuid NOT NULL REFERENCES rumah(id) ON DELETE CASCADE, nama text NOT NULL CHECK (length(nama) BETWEEN 1 AND 60), sertai timestamptz NOT NULL DEFAULT now());
CREATE INDEX ahli_rumah ON ahli(rumah);
CREATE SEQUENCE rekod_seq;
CREATE TABLE rekod (
  rumah uuid NOT NULL REFERENCES rumah(id) ON DELETE CASCADE, id text NOT NULL CHECK (id ~ '^\w{1,40}$'),
  jenis text NOT NULL CHECK (jenis IN ('cats','photos','health','weight','events','comments')),
  data jsonb NOT NULL DEFAULT '{}' CHECK (octet_length(data::text) < 20000),
  padam boolean NOT NULL DEFAULT false, diubah bigint NOT NULL, seq bigint NOT NULL DEFAULT 0, PRIMARY KEY (rumah, id));
CREATE INDEX rekod_tarik ON rekod(rumah, seq);
CREATE TABLE foto (rumah uuid NOT NULL REFERENCES rumah(id) ON DELETE CASCADE, id text NOT NULL CHECK (id ~ '^\w{1,60}$'),
  data text NOT NULL CHECK (length(data) < 3000000 AND data LIKE 'data:image/jpeg;base64,%'), dibuat timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (rumah, id));

CREATE FUNCTION rumah_saya() RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS
$$ SELECT rumah FROM public.ahli WHERE user_id = auth.user_id() $$;

-- Nombor turutan per rumah: kunci memastikan penarik tidak terlepas baris yang lambat commit.
CREATE FUNCTION rekod_cap() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(NEW.rumah::text, 7));
  NEW.diubah := least(NEW.diubah, (extract(epoch FROM pg_catalog.clock_timestamp()) * 1000)::bigint + 60000);
  NEW.seq := pg_catalog.nextval('public.rekod_seq');
  IF NEW.padam THEN NEW.data := '{}'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER rekod_cap BEFORE INSERT OR UPDATE ON rekod FOR EACH ROW EXECUTE FUNCTION rekod_cap();

-- Buang fail foto lama bila foto dipadam atau dipusing.
CREATE FUNCTION rekod_buang_foto() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF OLD.jenis = 'photos' AND OLD.data->>'bv' IS DISTINCT FROM NEW.data->>'bv' THEN
    DELETE FROM public.foto WHERE rumah = OLD.rumah AND id = OLD.data->>'bv'; END IF;
  RETURN NULL;
END $$;
CREATE TRIGGER rekod_buang_foto AFTER UPDATE ON rekod FOR EACH ROW EXECUTE FUNCTION rekod_buang_foto();

CREATE FUNCTION kod_baru() RETURNS text LANGUAGE sql VOLATILE SET search_path = '' AS
$$ SELECT string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + (get_byte(b, i) % 31), 1), '') FROM (SELECT uuid_send(gen_random_uuid()) || uuid_send(gen_random_uuid()) AS b) x, unnest(ARRAY[0,1,2,3,4,5,16,17,18,19]) i $$;

CREATE FUNCTION keadaan() RETURNS json LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT json_build_object('rumah', r.id, 'kod', r.kod, 'ahli', (SELECT json_agg(json_build_object('nama', a.nama, 'saya', a.user_id = auth.user_id()) ORDER BY a.sertai) FROM public.ahli a WHERE a.rumah = r.id))
  FROM public.rumah r WHERE r.id = public.rumah_saya() $$;

CREATE FUNCTION buat_rumah(nama text) RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r uuid;
BEGIN
  IF auth.user_id() IS NULL THEN RAISE EXCEPTION 'LOG_MASUK'; END IF;
  IF public.rumah_saya() IS NULL THEN
    INSERT INTO public.rumah(kod) VALUES (public.kod_baru()) RETURNING id INTO r;
    INSERT INTO public.ahli(user_id, rumah, nama) VALUES (auth.user_id(), r, left(trim(buat_rumah.nama), 60));
  END IF;
  RETURN public.keadaan();
END $$;

-- Kod sekali guna: bertukar selepas dipakai.
CREATE FUNCTION masuk_rumah(kod text, nama text) RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r uuid; lama uuid := public.rumah_saya();
BEGIN
  IF auth.user_id() IS NULL THEN RAISE EXCEPTION 'LOG_MASUK'; END IF;
  SELECT id INTO r FROM public.rumah x WHERE x.kod = upper(regexp_replace(masuk_rumah.kod, '[^A-Za-z0-9]', '', 'g')) FOR UPDATE;
  IF r IS NULL THEN RAISE EXCEPTION 'KOD_SALAH'; END IF;
  IF r = lama THEN RETURN public.keadaan(); END IF;
  IF lama IS NOT NULL THEN RAISE EXCEPTION 'SUDAH_ADA_RUMAH'; END IF;
  IF (SELECT count(*) FROM public.ahli WHERE rumah = r) >= 6 THEN RAISE EXCEPTION 'PENUH'; END IF;
  INSERT INTO public.ahli(user_id, rumah, nama) VALUES (auth.user_id(), r, left(trim(masuk_rumah.nama), 60));
  UPDATE public.rumah SET kod = public.kod_baru() WHERE id = r;
  RETURN public.keadaan();
END $$;

-- Tinggalkan rumah. Rumah yang tiada ahli dipadam bersama isinya.
CREATE FUNCTION keluar_rumah() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE r uuid := public.rumah_saya();
BEGIN
  IF r IS NULL THEN RETURN; END IF;
  PERFORM 1 FROM public.rumah WHERE id = r FOR UPDATE;
  DELETE FROM public.ahli WHERE user_id = auth.user_id();
  DELETE FROM public.rumah WHERE id = r AND NOT EXISTS (SELECT 1 FROM public.ahli WHERE rumah = r);
END $$;

-- Tolak perubahan: yang terkini menang. Tertakluk kepada RLS (SECURITY INVOKER).
CREATE FUNCTION tolak(item jsonb) RETURNS void LANGUAGE sql SET search_path = '' AS $$
  INSERT INTO public.rekod AS t (rumah, id, jenis, data, padam, diubah)
  SELECT public.rumah_saya(), i->>'id', i->>'jenis', coalesce(i->'data', '{}'), coalesce((i->>'padam')::boolean, false), (i->>'diubah')::bigint FROM jsonb_array_elements(item) i
  ON CONFLICT (rumah, id) DO UPDATE SET data = excluded.data, padam = excluded.padam, diubah = excluded.diubah
  WHERE excluded.diubah > t.diubah AND excluded.jenis = t.jenis $$;

ALTER TABLE rumah ENABLE ROW LEVEL SECURITY;
ALTER TABLE ahli ENABLE ROW LEVEL SECURITY;
ALTER TABLE rekod ENABLE ROW LEVEL SECURITY;
ALTER TABLE foto ENABLE ROW LEVEL SECURITY;
CREATE POLICY rekod_rumah ON rekod FOR ALL TO authenticated USING (rumah = (SELECT public.rumah_saya())) WITH CHECK (rumah = (SELECT public.rumah_saya()));
CREATE POLICY foto_rumah ON foto FOR ALL TO authenticated USING (rumah = (SELECT public.rumah_saya())) WITH CHECK (rumah = (SELECT public.rumah_saya()));
ALTER TABLE foto ALTER COLUMN rumah SET DEFAULT public.rumah_saya();

REVOKE ALL ON FUNCTION rumah_saya(), rekod_cap(), rekod_buang_foto(), kod_baru(), keadaan(), buat_rumah(text), masuk_rumah(text,text), keluar_rumah(), tolak(jsonb) FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE ON rekod TO authenticated;
GRANT SELECT, INSERT ON foto TO authenticated;
GRANT EXECUTE ON FUNCTION rumah_saya(), keadaan(), buat_rumah(text), masuk_rumah(text,text), keluar_rumah(), tolak(jsonb) TO authenticated;
