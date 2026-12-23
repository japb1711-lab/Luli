import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://umbdnepksgfvlwmbxjxm.supabase.co';
const supabaseKey = 'sb_publishable_cpzpGOrniE7uy5E8q_rgNw_sAT2L0yU';

export const supabase = createClient(supabaseUrl, supabaseKey);

// 1. Autenticación de padres
export const iniciarSesionPadre = (email, password) =>
  supabase.auth.signInWithPassword({ email, password });

export const cerrarSesionPadre = () => supabase.auth.signOut();

export const observarSesion = (callback) => {
  // Revisa si ya hay sesión activa al abrir la app
  supabase.auth.getSession().then(({ data: { session } }) => {
    callback(session?.user ?? null);
  });

  // Escucha cambios de login/logout en tiempo real
  const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session?.user ?? null);
  });

  // Devuelve función para limpiar el listener (igual que Firebase)
  return () => subscription.unsubscribe();
};

// 2. Guardar estado en la tabla `families` (usando family_code = 'fatima')
export const guardarEstadoFamilia = async (datos) => {
  const { error } = await supabase
    .from('families')
    .upsert(
      {
        family_code: 'fatima',
        ...datos,
        updated_at: new Date().toISOString()
      },
      { onConflict: 'family_code' }
    );
  if (error) throw error;
};

// 3. Escuchar cambios en tiempo real (equivale a onSnapshot de Firestore)
export const escucharEstadoFamilia = (callback, onError) => {
  // Carga inicial
  supabase
    .from('families')
    .select('*')
    .eq('family_code', 'fatima')
    .single()
    .then(({ data, error }) => {
      if (error) {
        if (onError) onError(error);
      } else if (data) {
        callback(data);
      }
    });

  // Suscripción en vivo a cambios en la tabla `families`
  const channel = supabase
    .channel('estado-fatima')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'families',
        filter: 'family_code=eq.fatima'
      },
      (payload) => {
        if (payload.new) callback(payload.new);
      }
    )
    .subscribe();

  return () => supabase.removeChannel(channel);
};
