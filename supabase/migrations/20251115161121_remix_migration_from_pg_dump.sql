--
-- PostgreSQL database dump
--


-- Dumped from database version 17.6
-- Dumped by pg_dump version 17.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--



--
-- Name: entity_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.entity_type AS ENUM (
    'person',
    'organization',
    'event',
    'place',
    'date'
);


--
-- Name: theory_category; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.theory_category AS ENUM (
    'government_coverup',
    'aliens_ufos',
    'ancient_civilizations',
    'corporate_conspiracy',
    'health_medical',
    'historical_events',
    'secret_societies',
    'technology',
    'environmental',
    'financial',
    'other'
);


--
-- Name: update_connection_count(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.update_connection_count() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'public'
    AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE theories SET connection_count = connection_count + 1 
    WHERE id = NEW.theory_a_id OR id = NEW.theory_b_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE theories SET connection_count = connection_count - 1 
    WHERE id = OLD.theory_a_id OR id = OLD.theory_b_id;
  END IF;
  RETURN NULL;
END;
$$;


--
-- Name: update_theory_updated_at(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.update_theory_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'public'
    AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;


SET default_table_access_method = heap;

--
-- Name: categories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.categories (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    category_type public.theory_category NOT NULL,
    color text NOT NULL,
    description text,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: entities; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.entities (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    type public.entity_type NOT NULL,
    description text,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: tags; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tags (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: theories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.theories (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid,
    title text NOT NULL,
    summary text NOT NULL,
    instagram_url text NOT NULL,
    video_url text,
    transcript text,
    ocr_text text,
    category_id uuid,
    connection_count integer DEFAULT 0,
    user_notes text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: theory_claims; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.theory_claims (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    theory_id uuid NOT NULL,
    claim_text text NOT NULL,
    claim_order integer NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: theory_connections; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.theory_connections (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    theory_a_id uuid NOT NULL,
    theory_b_id uuid NOT NULL,
    connection_strength integer DEFAULT 1,
    connection_reason text,
    shared_entities uuid[],
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT theory_connections_check CHECK ((theory_a_id < theory_b_id))
);


--
-- Name: theory_entities; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.theory_entities (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    theory_id uuid NOT NULL,
    entity_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: theory_tags; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.theory_tags (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    theory_id uuid NOT NULL,
    tag_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: categories categories_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_name_key UNIQUE (name);


--
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);


--
-- Name: entities entities_name_type_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.entities
    ADD CONSTRAINT entities_name_type_key UNIQUE (name, type);


--
-- Name: entities entities_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.entities
    ADD CONSTRAINT entities_pkey PRIMARY KEY (id);


--
-- Name: tags tags_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tags
    ADD CONSTRAINT tags_name_key UNIQUE (name);


--
-- Name: tags tags_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tags
    ADD CONSTRAINT tags_pkey PRIMARY KEY (id);


--
-- Name: theories theories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.theories
    ADD CONSTRAINT theories_pkey PRIMARY KEY (id);


--
-- Name: theory_claims theory_claims_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.theory_claims
    ADD CONSTRAINT theory_claims_pkey PRIMARY KEY (id);


--
-- Name: theory_connections theory_connections_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.theory_connections
    ADD CONSTRAINT theory_connections_pkey PRIMARY KEY (id);


--
-- Name: theory_connections theory_connections_theory_a_id_theory_b_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.theory_connections
    ADD CONSTRAINT theory_connections_theory_a_id_theory_b_id_key UNIQUE (theory_a_id, theory_b_id);


--
-- Name: theory_entities theory_entities_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.theory_entities
    ADD CONSTRAINT theory_entities_pkey PRIMARY KEY (id);


--
-- Name: theory_entities theory_entities_theory_id_entity_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.theory_entities
    ADD CONSTRAINT theory_entities_theory_id_entity_id_key UNIQUE (theory_id, entity_id);


--
-- Name: theory_tags theory_tags_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.theory_tags
    ADD CONSTRAINT theory_tags_pkey PRIMARY KEY (id);


--
-- Name: theory_tags theory_tags_theory_id_tag_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.theory_tags
    ADD CONSTRAINT theory_tags_theory_id_tag_id_key UNIQUE (theory_id, tag_id);


--
-- Name: idx_entities_name; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_entities_name ON public.entities USING btree (name);


--
-- Name: idx_entities_type; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_entities_type ON public.entities USING btree (type);


--
-- Name: idx_theories_category; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_theories_category ON public.theories USING btree (category_id);


--
-- Name: idx_theories_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_theories_created_at ON public.theories USING btree (created_at DESC);


--
-- Name: idx_theories_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_theories_user_id ON public.theories USING btree (user_id);


--
-- Name: idx_theory_connections_a; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_theory_connections_a ON public.theory_connections USING btree (theory_a_id);


--
-- Name: idx_theory_connections_b; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_theory_connections_b ON public.theory_connections USING btree (theory_b_id);


--
-- Name: idx_theory_entities_entity; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_theory_entities_entity ON public.theory_entities USING btree (entity_id);


--
-- Name: idx_theory_entities_theory; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_theory_entities_theory ON public.theory_entities USING btree (theory_id);


--
-- Name: idx_theory_tags_tag; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_theory_tags_tag ON public.theory_tags USING btree (tag_id);


--
-- Name: idx_theory_tags_theory; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_theory_tags_theory ON public.theory_tags USING btree (theory_id);


--
-- Name: theory_connections maintain_connection_count; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER maintain_connection_count AFTER INSERT OR DELETE ON public.theory_connections FOR EACH ROW EXECUTE FUNCTION public.update_connection_count();


--
-- Name: theories update_theories_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_theories_updated_at BEFORE UPDATE ON public.theories FOR EACH ROW EXECUTE FUNCTION public.update_theory_updated_at();


--
-- Name: theories theories_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.theories
    ADD CONSTRAINT theories_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id);


--
-- Name: theories theories_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.theories
    ADD CONSTRAINT theories_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: theory_claims theory_claims_theory_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.theory_claims
    ADD CONSTRAINT theory_claims_theory_id_fkey FOREIGN KEY (theory_id) REFERENCES public.theories(id) ON DELETE CASCADE;


--
-- Name: theory_connections theory_connections_theory_a_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.theory_connections
    ADD CONSTRAINT theory_connections_theory_a_id_fkey FOREIGN KEY (theory_a_id) REFERENCES public.theories(id) ON DELETE CASCADE;


--
-- Name: theory_connections theory_connections_theory_b_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.theory_connections
    ADD CONSTRAINT theory_connections_theory_b_id_fkey FOREIGN KEY (theory_b_id) REFERENCES public.theories(id) ON DELETE CASCADE;


--
-- Name: theory_entities theory_entities_entity_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.theory_entities
    ADD CONSTRAINT theory_entities_entity_id_fkey FOREIGN KEY (entity_id) REFERENCES public.entities(id) ON DELETE CASCADE;


--
-- Name: theory_entities theory_entities_theory_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.theory_entities
    ADD CONSTRAINT theory_entities_theory_id_fkey FOREIGN KEY (theory_id) REFERENCES public.theories(id) ON DELETE CASCADE;


--
-- Name: theory_tags theory_tags_tag_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.theory_tags
    ADD CONSTRAINT theory_tags_tag_id_fkey FOREIGN KEY (tag_id) REFERENCES public.tags(id) ON DELETE CASCADE;


--
-- Name: theory_tags theory_tags_theory_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.theory_tags
    ADD CONSTRAINT theory_tags_theory_id_fkey FOREIGN KEY (theory_id) REFERENCES public.theories(id) ON DELETE CASCADE;


--
-- Name: categories Categories are insertable by authenticated users; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Categories are insertable by authenticated users" ON public.categories FOR INSERT WITH CHECK ((auth.uid() IS NOT NULL));


--
-- Name: categories Categories are viewable by everyone; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Categories are viewable by everyone" ON public.categories FOR SELECT USING (true);


--
-- Name: entities Entities are insertable by authenticated users; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Entities are insertable by authenticated users" ON public.entities FOR INSERT WITH CHECK ((auth.uid() IS NOT NULL));


--
-- Name: entities Entities are viewable by authenticated users; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Entities are viewable by authenticated users" ON public.entities FOR SELECT USING ((auth.uid() IS NOT NULL));


--
-- Name: tags Tags are insertable by authenticated users; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tags are insertable by authenticated users" ON public.tags FOR INSERT WITH CHECK ((auth.uid() IS NOT NULL));


--
-- Name: tags Tags are viewable by authenticated users; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tags are viewable by authenticated users" ON public.tags FOR SELECT USING ((auth.uid() IS NOT NULL));


--
-- Name: theory_claims Users can delete claims for their theories; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can delete claims for their theories" ON public.theory_claims FOR DELETE USING ((EXISTS ( SELECT 1
   FROM public.theories
  WHERE ((theories.id = theory_claims.theory_id) AND (theories.user_id = auth.uid())))));


--
-- Name: theory_connections Users can delete connections for their theories; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can delete connections for their theories" ON public.theory_connections FOR DELETE USING ((EXISTS ( SELECT 1
   FROM public.theories
  WHERE (((theories.id = theory_connections.theory_a_id) OR (theories.id = theory_connections.theory_b_id)) AND (theories.user_id = auth.uid())))));


--
-- Name: theories Users can delete their own theories; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can delete their own theories" ON public.theories FOR DELETE USING ((auth.uid() = user_id));


--
-- Name: theory_entities Users can delete theory entities for their theories; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can delete theory entities for their theories" ON public.theory_entities FOR DELETE USING ((EXISTS ( SELECT 1
   FROM public.theories
  WHERE ((theories.id = theory_entities.theory_id) AND (theories.user_id = auth.uid())))));


--
-- Name: theory_tags Users can delete theory tags for their theories; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can delete theory tags for their theories" ON public.theory_tags FOR DELETE USING ((EXISTS ( SELECT 1
   FROM public.theories
  WHERE ((theories.id = theory_tags.theory_id) AND (theories.user_id = auth.uid())))));


--
-- Name: theory_claims Users can insert claims for their theories; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can insert claims for their theories" ON public.theory_claims FOR INSERT WITH CHECK ((EXISTS ( SELECT 1
   FROM public.theories
  WHERE ((theories.id = theory_claims.theory_id) AND (theories.user_id = auth.uid())))));


--
-- Name: theory_connections Users can insert connections for their theories; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can insert connections for their theories" ON public.theory_connections FOR INSERT WITH CHECK (((EXISTS ( SELECT 1
   FROM public.theories
  WHERE ((theories.id = theory_connections.theory_a_id) AND (theories.user_id = auth.uid())))) AND (EXISTS ( SELECT 1
   FROM public.theories
  WHERE ((theories.id = theory_connections.theory_b_id) AND (theories.user_id = auth.uid()))))));


--
-- Name: theories Users can insert their own theories; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can insert their own theories" ON public.theories FOR INSERT WITH CHECK ((auth.uid() = user_id));


--
-- Name: theory_entities Users can insert theory entities for their theories; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can insert theory entities for their theories" ON public.theory_entities FOR INSERT WITH CHECK ((EXISTS ( SELECT 1
   FROM public.theories
  WHERE ((theories.id = theory_entities.theory_id) AND (theories.user_id = auth.uid())))));


--
-- Name: theory_tags Users can insert theory tags for their theories; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can insert theory tags for their theories" ON public.theory_tags FOR INSERT WITH CHECK ((EXISTS ( SELECT 1
   FROM public.theories
  WHERE ((theories.id = theory_tags.theory_id) AND (theories.user_id = auth.uid())))));


--
-- Name: theory_claims Users can update claims for their theories; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can update claims for their theories" ON public.theory_claims FOR UPDATE USING ((EXISTS ( SELECT 1
   FROM public.theories
  WHERE ((theories.id = theory_claims.theory_id) AND (theories.user_id = auth.uid())))));


--
-- Name: theories Users can update their own theories; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can update their own theories" ON public.theories FOR UPDATE USING ((auth.uid() = user_id));


--
-- Name: theory_claims Users can view claims for their theories; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view claims for their theories" ON public.theory_claims FOR SELECT USING ((EXISTS ( SELECT 1
   FROM public.theories
  WHERE ((theories.id = theory_claims.theory_id) AND (theories.user_id = auth.uid())))));


--
-- Name: theory_connections Users can view connections for their theories; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view connections for their theories" ON public.theory_connections FOR SELECT USING ((EXISTS ( SELECT 1
   FROM public.theories
  WHERE (((theories.id = theory_connections.theory_a_id) OR (theories.id = theory_connections.theory_b_id)) AND (theories.user_id = auth.uid())))));


--
-- Name: theories Users can view their own theories; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view their own theories" ON public.theories FOR SELECT USING ((auth.uid() = user_id));


--
-- Name: theory_entities Users can view theory entities for their theories; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view theory entities for their theories" ON public.theory_entities FOR SELECT USING ((EXISTS ( SELECT 1
   FROM public.theories
  WHERE ((theories.id = theory_entities.theory_id) AND (theories.user_id = auth.uid())))));


--
-- Name: theory_tags Users can view theory tags for their theories; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view theory tags for their theories" ON public.theory_tags FOR SELECT USING ((EXISTS ( SELECT 1
   FROM public.theories
  WHERE ((theories.id = theory_tags.theory_id) AND (theories.user_id = auth.uid())))));


--
-- Name: categories; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

--
-- Name: entities; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.entities ENABLE ROW LEVEL SECURITY;

--
-- Name: tags; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;

--
-- Name: theories; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.theories ENABLE ROW LEVEL SECURITY;

--
-- Name: theory_claims; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.theory_claims ENABLE ROW LEVEL SECURITY;

--
-- Name: theory_connections; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.theory_connections ENABLE ROW LEVEL SECURITY;

--
-- Name: theory_entities; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.theory_entities ENABLE ROW LEVEL SECURITY;

--
-- Name: theory_tags; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.theory_tags ENABLE ROW LEVEL SECURITY;

--
-- PostgreSQL database dump complete
--


