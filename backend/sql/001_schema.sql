-- Ejecutar en Supabase → SQL Editor → New query → Run
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE public.boxes (
  id          uuid         NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  number      integer      NOT NULL UNIQUE CHECK (number > 0),
  responsible varchar(150) NOT NULL,
  opening     integer      NOT NULL DEFAULT 0 CHECK (opening >= 0),
  status      varchar(10)  NOT NULL DEFAULT 'open' CHECK (status IN ('open','closed')),
  created     date         NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE public.people (
  id   uuid         NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name varchar(150) NOT NULL UNIQUE
);

CREATE TABLE public.movements (
  id          uuid         NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  box_id      uuid         NOT NULL REFERENCES public.boxes(id),
  date        date         NOT NULL,
  concept     varchar(1000) NOT NULL,
  project     varchar(100) NOT NULL DEFAULT '',
  amount      integer      NOT NULL CHECK (amount > 0),
  direction   varchar(10)  NOT NULL CHECK (direction IN ('income','expense')),
  document    varchar(15)  NOT NULL CHECK (document IN ('factura','boleta','honorarios','recibo','ninguno')),
  reference   varchar(100) NOT NULL DEFAULT '',
  payment     varchar(20)  NOT NULL CHECK (payment IN ('Efectivo','Transferencia','Yape','Plin')),
  place       varchar(100) NOT NULL DEFAULT 'Lima',
  beneficiary varchar(150) NOT NULL DEFAULT 'IESCO S.A.C',
  spent_by    varchar(150) NOT NULL DEFAULT '',
  receipt     integer      NULL,
  created_at  timestamptz  NOT NULL DEFAULT NOW(),
  CONSTRAINT ck_receipt CHECK (
    (document = 'recibo' AND direction = 'expense' AND receipt IS NOT NULL AND receipt > 0)
    OR (document <> 'recibo' AND receipt IS NULL)
  )
);

CREATE UNIQUE INDEX ux_receipt_per_box ON public.movements(box_id, receipt) WHERE receipt IS NOT NULL;
CREATE INDEX ix_movements_box ON public.movements(box_id, created_at);

CREATE TABLE public.attachments (
  id          uuid         NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  movement_id uuid         NOT NULL REFERENCES public.movements(id) ON DELETE CASCADE,
  name        varchar(255) NOT NULL,
  file        varchar(255) NOT NULL UNIQUE,
  mime        varchar(100) NOT NULL,
  created_at  timestamptz  NOT NULL DEFAULT NOW()
);
