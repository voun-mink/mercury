// src/hooks/useStore.ts
import { useState, useEffect } from 'react';
import { Observable } from 'rxjs';
import { appStore } from '../store/appStore';

export function useObservable<T>(observable: Observable<T>, initialValue: T): T {
  const [value, setValue] = useState<T>(initialValue);

  useEffect(() => {
    const subscription = observable.subscribe({
      next: (data) => setValue(data),
      error: (error) => console.error('Ошибка:', error),
    });

    return () => subscription.unsubscribe();
  }, [observable]);

  return value;
}

// Хук для всех состояний создания
export function useCreationStates() {
  const createStartEvent = useObservable(appStore.createStartEvent$, false);
  const createEndEvent = useObservable(appStore.createEndEvent$, false);
  const createGatewayEvent = useObservable(appStore.createGatewayEvent$, false);
  const createTaskEvent = useObservable(appStore.createTaskEvent$, false);

  return {
    createStartEvent,
    createEndEvent,
    createGatewayEvent,
    createTaskEvent,
    // Методы
    startCreateStartEvent: appStore.startCreateStartEvent,
    finishCreateStartEvent: appStore.finishCreateStartEvent,

    startCreateEndEvent: appStore.startCreateEndEvent,
    finishCreateEndEvent: appStore.finishCreateEndEvent,

    startCreateGateway: appStore.startCreateGateway,
    finishCreateGateway: appStore.finishCreateGateway,

    startCreateTask: appStore.startCreateTask,
    finishCreateTask: appStore.finishCreateTask
  };
}