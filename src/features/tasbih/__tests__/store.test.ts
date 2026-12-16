import { useTasbih } from '../store';

beforeEach(() => {
  useTasbih.setState({ dhikrId: 'subhanallah', count: 0, target: 33, rounds: 0, totals: {} });
});

describe('tasbih store', () => {
  it('counts and completes a round at the target', () => {
    const { increment } = useTasbih.getState();
    let completed = false;
    for (let i = 0; i < 33; i++) completed = increment();
    expect(completed).toBe(true);
    expect(useTasbih.getState()).toMatchObject({ count: 0, rounds: 1, totals: { subhanallah: 33 } });
  });

  it('counts without limit when no target is set', () => {
    useTasbih.getState().setTarget(0);
    for (let i = 0; i < 150; i++) expect(useTasbih.getState().increment()).toBe(false);
    expect(useTasbih.getState().count).toBe(150);
  });

  it('undo steps back across a completed round', () => {
    const s = useTasbih.getState();
    for (let i = 0; i < 33; i++) s.increment();
    useTasbih.getState().undo();
    expect(useTasbih.getState()).toMatchObject({ count: 32, rounds: 0, totals: { subhanallah: 32 } });
  });

  it('undo does nothing at zero', () => {
    useTasbih.getState().undo();
    expect(useTasbih.getState()).toMatchObject({ count: 0, rounds: 0, totals: {} });
  });

  it('keeps lifetime totals per dhikr when switching', () => {
    useTasbih.getState().increment();
    useTasbih.getState().selectDhikr('alhamdulillah', 33);
    useTasbih.getState().increment();
    useTasbih.getState().increment();
    expect(useTasbih.getState().totals).toEqual({ subhanallah: 1, alhamdulillah: 2 });
    expect(useTasbih.getState().count).toBe(2);
  });
});
