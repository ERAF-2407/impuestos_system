"use client"
import React, { createContext, useReducer } from 'react';

interface State {
  value: any; // reemplaza 'any' con el tipo de tu valor
}

interface Action {
  type: string;
  payload: any; // reemplaza 'any' con el tipo de tu payload
}

const initialState: State = {
  value: null, // inicializa tu valor aquí
};

const reducer = (state: State, action: Action) => {
  switch (action.type) {
    case 'UPDATE_VALUE':
      return {
        ...state,
        value: action.payload,
      };
    default:
      return state;
  }
};

export const GlobalContext = createContext<{
  state: State;
  dispatch: React.Dispatch<any>;
}>({
  state: initialState,
  dispatch: () => null,
});

export const GlobalProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  return (
    <GlobalContext.Provider value={{ state, dispatch }}>
      {children}
    </GlobalContext.Provider>
  );
};
