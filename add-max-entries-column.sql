-- Migration to add max_entries_per_user column to raffles table
-- Run this in your Supabase SQL Editor

-- Add the missing column
ALTER TABLE raffles 
ADD COLUMN IF NOT EXISTS max_entries_per_user INTEGER;

-- Update category constraint to include 'both'
ALTER TABLE raffles 
DROP CONSTRAINT IF EXISTS raffles_category_check;

ALTER TABLE raffles 
ADD CONSTRAINT raffles_category_check 
CHECK (category IN ('web2', 'web3', 'both'));
