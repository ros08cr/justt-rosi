
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const SUPABASE_URL = 'https://qhqqcyjiaixthwzwporo.supabase.co'

const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_DNdNy6a3ihbDztPAxJSeSQ_cdRVdHga'

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
)
