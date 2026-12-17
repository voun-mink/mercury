import { Subject, BehaviorSubject, Observable } from 'rxjs';
import { debounceTime, distinctUntilChanged, map } from 'rxjs/operators';

// 1. Subject - для отправки событий
export const searchSubject = new Subject<string>();

// 2. BehaviorSubject - хранит текущее значение
export const createStartEventSubject = new BehaviorSubject<{ create: boolean } | null>(null);

// 3. Создание потока с операторами
export const searchResults$ = searchSubject.pipe(
  debounceTime(300), // задержка 300мс
  distinctUntilChanged(), // только если изменилось
  map((searchTerm) => {
    // Имитация поиска
    return `Результаты для: ${searchTerm}`;
  })
);

// 4. Поток для отслеживания состояния пользователя
export const createStartEvent$ = createStartEventSubject.asObservable();