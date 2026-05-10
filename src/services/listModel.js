import { supabase } from './supabase';

export const listModel = {
  async getAll() {
    const { data, error } = await supabase.from('lists').select('*').order('created_at', { ascending: true });
    if (error) throw error;
    return data;
  },
  async create(title) {
    const { data, error } = await supabase.from('lists').insert([{ title }]).select();
    if (error) throw error;
    return data[0];
  },
  async delete(id) {
    const { error } = await supabase.from('lists').delete().eq('id', id);
    if (error) throw error;
  }
};