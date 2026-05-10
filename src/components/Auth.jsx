import { useState } from 'react';
import { supabase } from '../services/supabase';

export default function Auth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async (isLogin) => {
    setLoading(true);
    const { error } = isLogin 
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });
    
    if (error) alert(error.message);
    setLoading(false);
  };

  return (
    <div className="bg-gray-900 p-10 rounded-2xl shadow-3xl w-full max-w-md border border-gray-800">
      <h2 className="text-3xl font-extrabold mb-8 text-center text-gray-100 tracking-tight">
        To-Do <span className="text-teal-400">Auth</span>
      </h2>
      
      <div className="space-y-5">
        <input 
          type="email" 
          placeholder="Seu melhor email" 
          className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 placeholder:text-gray-500 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition" 
          onChange={e => setEmail(e.target.value)} 
        />
        <input 
          type="password" 
          placeholder="Sua senha secreta" 
          className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 placeholder:text-gray-500 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition" 
          onChange={e => setPassword(e.target.value)} 
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mt-8">
        <button 
          onClick={() => handleAuth(true)} 
          disabled={loading} 
          className="w-full bg-teal-600 text-white p-3 rounded-lg hover:bg-teal-500 transition font-semibold text-lg shadow-md disabled:opacity-60"
        >
          {loading ? 'Entrando...' : 'Entrar'}
        </button>
        <button 
          onClick={() => handleAuth(false)} 
          disabled={loading} 
          className="w-full bg-gray-700 text-gray-200 p-3 rounded-lg hover:bg-gray-600 transition font-semibold text-lg"
        >
          Registrar
        </button>
      </div>
    </div>
  );
}