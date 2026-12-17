import { useEffect, useState } from 'react';
import { Observable } from 'rxjs';

export function useObservable<T>(observable: Observable<T>, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);

  useEffect(() => {
    const subscription = observable.subscribe({
      next: (data) => setValue(data),
      error: (error) => console.error('Ошибка в потоке:', error),
    });

    return () => subscription.unsubscribe();
  }, [observable]);

  return value;
}