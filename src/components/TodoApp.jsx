import { useState } from 'react';
import { useTodos } from '../hooks/useTodos';
import { supabase } from '../services/supabase';

export default function TodoApp({ session }) {
  // Puxando a nova função editTask do hook
  const {
    lists = [], activeListId, setActiveListId, addList, removeList,
    tasks = [], addTask, toggleTask, removeTask, editTask, loading 
  } = useTodos();
  
  const [newListTitle, setNewListTitle] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Novos estados para gerenciar o modo de edição
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editingTaskTitle, setEditingTaskTitle] = useState('');

  const handleAddList = async (e) => {
    e.preventDefault();
    if (!newListTitle.trim()) return;

    setIsSubmitting(true);
    try {
      await addList(newListTitle); 
      setNewListTitle(''); 
    } catch (error) {
      alert(`Erro ao criar lista: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    setIsSubmitting(true);
    try {
      await addTask(newTaskTitle); 
      setNewTaskTitle(''); 
    } catch (error) {
      alert(`Erro ao criar tarefa: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Funções para controle da edição
  const startEditing = (task) => {
    setEditingTaskId(task.id);
    setEditingTaskTitle(task.title);
  };

  const saveEdit = async (id) => {
    if (!editingTaskTitle.trim()) return;
    try {
      await editTask(id, editingTaskTitle);
      setEditingTaskId(null); // Sai do modo de edição após salvar
    } catch (error) {
      alert(`Erro ao editar: ${error.message}`);
    }
  };

  return (
    <div className="bg-gray-900 w-full max-w-6xl rounded-2xl shadow-3xl overflow-hidden flex flex-col md:flex-row min-h-[650px] border border-gray-800">
      
      {/* Sidebar - Listas */}
      <div className="w-full md:w-1/4 bg-gray-800 border-r border-gray-700 p-6 flex flex-col">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-xl font-bold text-gray-100 tracking-tight">Minhas Listas</h2>
          <button onClick={() => supabase.auth.signOut()} className="text-xs text-red-400 hover:text-red-300 hover:underline">Sair</button>
        </div>
        
        <form onSubmit={handleAddList} className="flex flex-col mb-8">
          <input 
            value={newListTitle} 
            onChange={e => setNewListTitle(e.target.value)} 
            placeholder="Nome da nova lista..." 
            disabled={isSubmitting}
            className="w-full p-3 bg-gray-700 border border-gray-600 rounded-t-lg text-sm text-gray-100 placeholder:text-gray-400 focus:outline-none focus:border-teal-500 transition disabled:opacity-50 shadow-inner" 
          />
          <button 
            type="submit" 
            disabled={isSubmitting} 
            className="w-full bg-teal-600 text-white p-3 rounded-b-lg hover:bg-teal-500 font-bold text-sm uppercase tracking-wide shadow-md transition disabled:opacity-50"
          >
            Criar Lista
          </button>
        </form>

        <ul className="flex-1 overflow-y-auto space-y-1 pr-1 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
          {lists?.map(list => (
            <li 
              key={list.id} 
              className={`flex justify-between items-center p-3 rounded-md cursor-pointer group transition duration-150 ${activeListId === list.id ? 'bg-teal-900/50 border border-teal-700' : 'hover:bg-gray-700'}`} 
              onClick={() => setActiveListId(list.id)}
            >
              <span className={`truncate ${activeListId === list.id ? 'font-semibold text-white' : 'text-gray-300'}`}>
                {list.title}
              </span>
              <button 
                onClick={async (e) => { 
                  e.stopPropagation(); 
                  try { await removeList(list.id); } catch(err) { alert(err.message); }
                }} 
                className="text-gray-500 hover:text-red-400 text-sm opacity-0 group-hover:opacity-100 transition"
              >
                ✖
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Main Content - Tarefas */}
      <div className="w-full md:w-3/4 p-8 flex flex-col bg-gray-950">
        {activeListId ? (
          <>
            <h2 className="text-3xl font-extrabold mb-8 text-white tracking-tight">
              {lists?.find(l => l.id === activeListId)?.title || 'Tarefas'}
            </h2>
            
            <form onSubmit={handleAddTask} className="flex mb-8 shadow-inner">
              <input 
                value={newTaskTitle} 
                onChange={e => setNewTaskTitle(e.target.value)} 
                placeholder="O que precisa ser feito?" 
                disabled={isSubmitting}
                className="flex-1 p-4 bg-gray-800 border border-gray-700 rounded-l-xl text-lg text-gray-100 placeholder:text-gray-500 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition disabled:opacity-50" 
              />
              <button type="submit" disabled={isSubmitting} className="bg-teal-600 text-white px-8 py-4 flex items-center justify-center rounded-r-xl hover:bg-teal-500 font-bold text-lg shadow-md transition disabled:opacity-50">
                Adicionar
              </button>
            </form>

            {loading ? (
              <p className="text-gray-500 text-center mt-12 text-lg">Carregando tarefas...</p>
            ) : (
              <ul className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin scrollbar-thumb-gray-800 scrollbar-track-transparent">
                {(!tasks || tasks.length === 0) && (
                  <p className="text-gray-600 text-center text-lg mt-12 border border-gray-800 border-dashed p-10 rounded-xl">
                    Nenhuma tarefa aqui ainda. Use o campo acima para criar sua primeira tarefa!
                  </p>
                )}
                {tasks?.map(task => (
                  <li 
                    key={task.id} 
                    className={`flex items-center justify-between p-5 bg-gray-800/80 border border-gray-700 rounded-xl shadow-inner transition ${task.is_completed ? 'bg-gray-900 border-gray-800 opacity-60' : 'hover:bg-gray-700/50'}`}
                  >
                    {/* Renderização Condicional: Modo de Edição vs Modo de Leitura */}
                    {editingTaskId === task.id ? (
                      <div className="flex-1 flex items-center gap-3 mr-4">
                        <input 
                          value={editingTaskTitle} 
                          onChange={(e) => setEditingTaskTitle(e.target.value)} 
                          autoFocus
                          className="flex-1 p-2 bg-gray-950 border border-teal-500 rounded text-gray-100 outline-none" 
                        />
                        <button onClick={() => saveEdit(task.id)} className="text-teal-400 font-bold hover:text-teal-300">Salvar</button>
                        <button onClick={() => setEditingTaskId(null)} className="text-gray-500 hover:text-gray-400">Cancelar</button>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-4">
                          <input 
                            type="checkbox" 
                            checked={task.is_completed} 
                            onChange={async () => {
                              try { await toggleTask(task.id, task.is_completed); } catch(err) { alert(err.message); }
                            }} 
                            className="w-6 h-6 bg-gray-700 border-gray-600 text-teal-600 rounded cursor-pointer focus:ring-teal-500 focus:ring-offset-gray-900" 
                          />
                          <span className={`text-lg font-medium transition ${task.is_completed ? 'line-through text-gray-500' : 'text-gray-100'}`}>
                            {task.title}
                          </span>
                        </div>
                        <div className="flex gap-4">
                          <button onClick={() => startEditing(task)} className="text-blue-400 hover:text-blue-300 text-sm font-medium transition">
                            Editar
                          </button>
                          <button onClick={async () => {
                            try { await removeTask(task.id); } catch(err) { alert(err.message); }
                          }} className="text-gray-500 hover:text-red-400 text-sm font-medium transition">
                            Deletar
                          </button>
                        </div>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-600 border-2 border-dashed border-gray-800 rounded-2xl p-10">
            <span className="text-6xl mb-4">🗂️</span>
            <p className="text-xl">Selecione ou crie uma lista na barra lateral para começar.</p>
          </div>
        )}
      </div>
    </div>
  );
}