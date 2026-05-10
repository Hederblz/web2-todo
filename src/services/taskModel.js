import { supabase } from './supabase';

export const taskModel = {
  async getByListId(listId) {
    const { data, error } = await supabase.from('tasks').select('*').eq('list_id', listId).order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },
  async create(listId, title) {
    const { data, error } = await supabase.from('tasks').insert([{ list_id: listId, title }]).select();
    if (error) throw error;
    return data[0];
  },
  async toggleComplete(id, currentStatus) {
    const { data, error } = await supabase.from('tasks').update({ is_completed: !currentStatus }).eq('id', id).select();
    if (error) throw error;
    return data[0];
  },
  // NOVA FUNÇÃO DE EDIÇÃO AQUI:
  async updateTitle(id, newTitle) {
    const { data, error } = await supabase.from('tasks').update({ title: newTitle }).eq('id', id).select();
    if (error) throw error;
    return data[0];
  },
  async delete(id) {
    const { error } = await supabase.from('tasks').delete().eq('id', id);
    if (error) throw error;
  }
};