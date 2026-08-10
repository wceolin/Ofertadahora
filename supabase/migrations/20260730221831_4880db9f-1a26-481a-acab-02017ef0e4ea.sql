CREATE POLICY "imagens anuncios visiveis" ON storage.objects
FOR SELECT TO anon, authenticated USING (bucket_id = 'anuncios');

CREATE POLICY "admins enviam imagens" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'anuncios' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "admins atualizam imagens" ON storage.objects
FOR UPDATE TO authenticated
USING (bucket_id = 'anuncios' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "admins apagam imagens" ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'anuncios' AND public.has_role(auth.uid(), 'admin'));