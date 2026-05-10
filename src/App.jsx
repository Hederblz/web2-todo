import { useState, useEffect } from 'react';
import { supabase } from './services/supabase';
import Auth from './components/Auth';
import TodoApp from './components/TodoApp';

export default function App() {
  const [session, setSession] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setSession(session));
    return () => subscription.unsubscribe();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      {!session ? <Auth /> : <TodoApp session={session} />}
    </div>
  );
}