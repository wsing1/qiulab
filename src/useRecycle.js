import { useReducer } from 'react';
import { binDefaults, duckBrood } from './data/recycle';

function initial(epoch = 0) {
  return {
    epoch, bin: binDefaults, desktop: [], pearlTakes: 0, pearlMissing: false, pearlReturnAt: null,
    missingStar: null, eyeInstalled: false, launchCount: 0, skullFound: false, hatted: false,
    waveDuckFound: false, broodAllowed: false, duckIndex: 0, unlocked: false,
  };
}

function remove(ids, id) {
  return ids.filter((entry) => entry !== id);
}

function withoutBinItems(state, ids) {
  return {
    ...state,
    bin: state.bin.filter((id) => !ids.includes(id)),
    pearlMissing: state.pearlMissing && !ids.includes('pearl-001'),
  };
}

function recycleReducer(state, action) {
  switch (action.type) {
    case 'restore':
      if (!state.bin.includes(action.id)) return state;
      return {
        ...state, bin: remove(state.bin, action.id), desktop: [...state.desktop, action.id],
        broodAllowed: state.broodAllowed || action.id === 'duck-01',
      };
    case 'return-to-bin':
      if (!state.desktop.includes(action.id)) return state;
      return { ...state, desktop: remove(state.desktop, action.id), bin: [...state.bin, action.id] };
    case 'delete':
      return withoutBinItems(state, [action.id]);
    case 'empty':
      return withoutBinItems(state, state.bin);
    case 'reset':
      return initial(state.epoch + 1);
    case 'visit': {
      const next = duckBrood[state.duckIndex + 1];
      if (!state.broodAllowed || !next) return state;
      return { ...state, duckIndex: state.duckIndex + 1, bin: [...state.bin, next.id] };
    }
    case 'pearl-take':
      if (state.pearlTakes >= 2) return state;
      return {
        ...state, pearlTakes: state.pearlTakes + 1, pearlMissing: state.pearlTakes === 1,
        bin: state.pearlTakes === 1 ? [...state.bin, 'pearl-001'] : state.bin,
      };
    case 'pearl-return':
      if (!state.pearlMissing || !state.desktop.includes('pearl-001')) return state;
      return { ...state, desktop: remove(state.desktop, 'pearl-001'), pearlMissing: false, pearlReturnAt: action.now };
    case 'star-lost':
      if (state.missingStar !== null) return state;
      return { ...state, missingStar: action.index, bin: [...state.bin, 'eye-found'] };
    case 'eye-install':
      if (!state.desktop.includes('eye-found')) return state;
      return { ...state, desktop: remove(state.desktop, 'eye-found'), eyeInstalled: true };
    case 'launch':
      return { ...state, launchCount: state.launchCount + 1 };
    case 'skull-escaped':
      if (state.skullFound) return state;
      return { ...state, skullFound: true, bin: [...state.bin, 'skull'] };
    case 'hat-skull':
      return { ...state, hatted: true };
    case 'duck-found':
      if (state.waveDuckFound) return state;
      return { ...state, waveDuckFound: true, bin: [...state.bin, 'duck-01'] };
    case 'unlock':
      return { ...state, unlocked: true };
    default:
      return state;
  }
}

export function useRecycle() {
  return useReducer(recycleReducer, 0, initial);
}
