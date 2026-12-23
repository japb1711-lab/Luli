import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://umbdnepksgfvlwmbxjxm.supabase.co'
const supabaseKey = 'sb_publishable_cpzpGOrniE7uy5E8q_rgNw_sAT2L0yU'

export const supabase = createClient(supabaseUrl, supabaseKey)
