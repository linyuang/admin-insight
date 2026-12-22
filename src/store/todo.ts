import { create } from "zustand";

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

interface TodoState {
  todos: Todo[];
  addTodo: (text: string) => void;
  toggleTodo: (id: number) => void;
  deleteTodo: (id: number) => void;
}


export const useTodoStore = create<TodoState>((set) => ({
  todos: [],
  addTodo: (text) => {
    return set((state) => {
      return {
        todos: [
          ...state.todos,
          {
            id: Date.now(),
            text,
            completed: false,
          }
        ]
      }
    })
  },
  toggleTodo: (id) => {
    return set((state) => {
      return {
        todos: state.todos.map((todo) => {
          if (todo.id === id) {
            return {
              ...todo,
              completed: !todo.completed,
            }
          }
          return todo
        })
      }
    })
  },
  deleteTodo: (id) => {
    return set((state) => {
      return {
        todos: state.todos.filter((todo) => todo.id !== id)
      }
    })
  }
}));