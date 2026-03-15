-- Create polls table
CREATE TABLE public.polls (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  options JSONB NOT NULL,
  admin_token TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create votes table
CREATE TABLE public.votes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  poll_id UUID NOT NULL REFERENCES public.polls(id) ON DELETE CASCADE,
  option_index INTEGER NOT NULL,
  voter_identifier TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(poll_id, voter_identifier)
);

-- Enable Row Level Security
ALTER TABLE public.polls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.votes ENABLE ROW LEVEL SECURITY;

-- Policies for polls: Anyone can read and create
CREATE POLICY "Anyone can read polls"
ON public.polls
FOR SELECT
USING (true);

CREATE POLICY "Anyone can create polls"
ON public.polls
FOR INSERT
WITH CHECK (true);

-- Policies for votes: Anyone can create (with unique constraint preventing duplicates)
CREATE POLICY "Anyone can create votes"
ON public.votes
FOR INSERT
WITH CHECK (true);

-- Only allow viewing votes for poll results (we'll handle admin check in the app)
CREATE POLICY "Anyone can read votes"
ON public.votes
FOR SELECT
USING (true);

-- Create index for faster lookups
CREATE INDEX idx_votes_poll_id ON public.votes(poll_id);
CREATE INDEX idx_votes_voter_identifier ON public.votes(voter_identifier);