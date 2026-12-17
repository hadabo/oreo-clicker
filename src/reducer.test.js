import reducer from './reducer';
import { OREO_CLICK_VALUE } from './constants';
import { newTower } from './modes/stack/tower';

describe('Game Reducer', () => {
  const initialState = {
    oreos: 0,
    clicks: 0,
    speed: 0,
    gadgets: [
      { type: 'cursor', count: 0, cost: 10, speed: 1, inflation: 1.15 }
    ],
    messages: [],
    ticks: 0,
    gadgetsCount: 0
  };

  test('GET_OREO action increases oreos and clicks', () => {
    const action = { type: 'GET_OREO' };
    const newState = reducer(initialState, action);
    
    expect(newState.oreos).toBe(OREO_CLICK_VALUE);
    expect(newState.clicks).toBe(1);
  });

  test('prestige resets the bank but preserves Classic stage progress', () => {
    const reset = reducer({ ...initialState, clicks: 35, oreos: 1000000 }, {
      type: 'PRESTIGE', payload: { initialGadgets: initialState.gadgets }
    });

    expect(reset.clicks).toBe(0);
    expect(reset.lifetimeTaps).toBe(35);
    const next = reducer(reset, { type: 'GET_OREO' });
    expect(next.lifetimeTaps).toBe(36);
    expect(next.oreos).toBeCloseTo(1.1);
  });

  test('buying an upgrade never lets a player reclaim points or reset without a reward', () => {
    const prestige = { type: 'PRESTIGE', payload: { initialGadgets: [] } };
    const first = reducer({ ...initialState, oreos: 1250000 }, prestige);
    expect(reducer(first, prestige)).toBe(first);
    const spent = reducer(first, {
      type: 'BUY_PRESTIGE_UPGRADE', payload: { upgrade: { id: 'click_power_1', cost: 1 } }
    });
    const short = { ...spent, oreos: 2749999 };
    expect(reducer(short, prestige)).toBe(short);
    const next = reducer({ ...spent, oreos: 2750000 }, prestige);
    expect(next.prestige).toEqual({ level: 2, points: 1, multiplier: 1.2, totalEarned: 4000000 });
  });

  test('power taps and perfect drops charge a shared boost for five successful actions only', () => {
    const tap = { type: 'GET_OREO' };
    const drop = { type: 'DROP_LAYER', offset: 0 };
    let state = reducer({ ...initialState, clicks: 19, tower: newTower() }, tap);
    state = reducer(state, { type: 'SET_MODE', mode: 'stack' });
    state = reducer(reducer(state, drop), drop);
    expect(state).toMatchObject({ oreos: 11, boostCharge: 0, boostLeft: 5 });
    state = reducer(state, { type: 'DROP_LAYER', offset: 15 });
    expect(state).toMatchObject({ oreos: 27, boostLeft: 4, tower: { reward: 6 } });
    state = reducer(state, { type: 'DROP_LAYER', offset: 100 });
    expect(state.boostLeft).toBe(4);
    state = reducer(state, { type: 'SET_MODE', mode: 'classic' });
    for (let i = 0; i < 4; i++) state = reducer(state, tap);
    expect(state).toMatchObject({ oreos: 35, boostLeft: 0 });
    expect(reducer({ ...state, combo: 0 }, tap).oreos).toBe(36);
  });

  test('BUY_GADGET action updates state correctly', () => {
    const stateWithOreos = { ...initialState, oreos: 20 };
    const newGadgets = [
      { type: 'cursor', count: 1, cost: 12, speed: 1, inflation: 1.15 }
    ];
    
    const action = { 
      type: 'BUY_GADGET', 
      totalCost: 10, 
      newGadgets 
    };
    
    const newState = reducer(stateWithOreos, action);
    
    expect(newState.oreos).toBe(10);
    expect(newState.gadgetsCount).toBe(1);
    expect(newState.gadgets).toEqual(newGadgets);
    expect(newState.speed).toBe(1);
  });

  test('PUSH_MESSAGE action adds message', () => {
    const message = { type: 'info', text: 'Test message', time: 5, id: 123 };
    const action = { type: 'PUSH_MESSAGE', newMessage: message };
    
    const newState = reducer(initialState, action);
    
    expect(newState.messages).toHaveLength(1);
    expect(newState.messages[0]).toEqual(message);
  });

  test('TICK action updates ticks and oreos', () => {
    const stateWithSpeed = { 
      ...initialState, 
      speed: 2,
      gadgets: [
        { type: 'cursor', count: 2, cost: 10, speed: 1, inflation: 1.15 }
      ]
    };
    
    const action = { type: 'TICK', payload: { elapsedTime: 5 } };
    const newState = reducer(stateWithSpeed, action);
    
    expect(newState.ticks).toBe(5);
    expect(newState.oreos).toBe(2); // speed * 1 tick
  });
});
