import { BehaviorSubject, Observable } from 'rxjs';
import { map, distinctUntilChanged, filter } from 'rxjs/operators';

import * as images from '../images';

import * as interfaces from '../interfaces';
import { AppState } from './interfaces';
import { initialStateElementObjects } from './initialState';

// Начальное состояние
const initialState: AppState = {
    elementImageTemplates: {},
    elementsOnCanvas: [],

    // Состояния создания
    createStartEvent: false,
    createEndEvent: false,
    createGateway: false,
    createTask: false,
    indicationCreationPointer: false,
    deleteElement: false,


};

// Класс хранилища
// src/store/appStore.ts (продолжение)
class AppStore {
  private state$ = new BehaviorSubject<AppState>(initialState);
  private processMapSubject = new BehaviorSubject<interfaces.ProcessMap>({ elements: [] });
  public state = this.state$.asObservable();
  public processMap$ = this.processMapSubject.asObservable();

  // ============ СЕЛЕКТОРЫ ============
  
  // Селекторы для createStartEvent
  get createStartEvent$(): Observable<boolean> {
    return this.state$.pipe(
      map(state => state.createStartEvent),
      distinctUntilChanged()
    );
  }

  // Селекторы для createTrigger
  get createEndEvent$(): Observable<boolean> {
    return this.state$.pipe(
      map(state => state.createEndEvent),
      distinctUntilChanged()
    );
  }

  // Селекторы для createGateway
  get createGatewayEvent$(): Observable<boolean> {
    return this.state$.pipe(
      map(state => state.createGateway),
      distinctUntilChanged()
    );
  }

  // Селекторы для createTask
  get createTaskEvent$(): Observable<boolean> {
    return this.state$.pipe(
      map(state => state.createTask),
      distinctUntilChanged()
    );
  }

  get indicationCreationPointer(): Observable<boolean> {
    return this.state$.pipe(
        map(state => state.indicationCreationPointer),
        distinctUntilChanged()
    );
  }

  get deleteElement(): Observable<boolean> {
    return this.state$.pipe(
        map(state => state.deleteElement),
        distinctUntilChanged()
    );
  }

  get elementsOnCanvas(): Observable<interfaces.ElementImageTemplate[]> {
    return this.state$.pipe(
        map(state => state.elementsOnCanvas),
        distinctUntilChanged()
    )
  } 

  get elementImageTemplates(): Observable<interfaces.ElementImageTemplates> {
    return this.state$.pipe(
        map(state => state.elementImageTemplates),
        distinctUntilChanged()
    )
  } 

  // get getProcessMap(): Observable<interfaces.ProcessMap> { return this.processMapSubject.getValue() }

  getProcessMap = () => this.processMapSubject.getValue();

  // Комбинированный селектор для всех состояний создания
  get creationStates$(): Observable<{
    elementImageTemplates: interfaces.ElementImageTemplates;
    elementsOnCanvas: interfaces.ElementImageTemplate[];
    createStartEvent: boolean;
    createEndEvent: boolean;
    createGateway: boolean;
    createTask: boolean;
    indicationCreationPointer: boolean;
    deleteElement: boolean;
  }> {
    return this.state$.pipe(
      map(state => ({
        elementImageTemplates: state.elementImageTemplates,
        elementsOnCanvas: state.elementsOnCanvas,
        createStartEvent: state.createStartEvent,
        createEndEvent: state.createEndEvent,
        createGateway: state.createGateway,
        createTask: state.createTask,
        indicationCreationPointer: state.indicationCreationPointer,
        deleteElement: state.deleteElement
      })),
      distinctUntilChanged((prev, curr) =>
        prev.elementImageTemplates === curr.elementImageTemplates &&
        prev.elementsOnCanvas === curr.elementsOnCanvas &&
        prev.createStartEvent === curr.createStartEvent &&
        prev.createEndEvent === curr.createEndEvent &&
        prev.createGateway === curr.createGateway &&
        prev.createTask === curr.createTask &&
        prev.indicationCreationPointer === curr.indicationCreationPointer &&
        prev.deleteElement === curr.deleteElement
      )
    );
  }

  // ============ МЕТОДЫ ДЛЯ CREATE_START_EVENT ============
  
  setCreateStartEvent = (value: boolean) => {
    this.updateState({ createStartEvent: value });
  };

  startCreateStartEvent = () => {
    this.setCreateStartEvent(true);
  };

  finishCreateStartEvent = () => {
    this.setCreateStartEvent(false);
  };

  // ============ МЕТОДЫ ДЛЯ CREATE_END_EVENT ============
  
  setCreateEndEvent = (value: boolean) => {
    this.updateState({ createEndEvent: value });
  };

  startCreateEndEvent = () => {
    this.setCreateEndEvent(true);
  };

  finishCreateEndEvent = () => {
    this.setCreateEndEvent(false);
  };

  // ============ МЕТОДЫ ДЛЯ IS_CREATING (общий статус) ============
  
  setCreateGateway = (value: boolean) => {
    this.updateState({ createGateway: value });
  };

  startCreateGateway = () => {
    this.setCreateGateway(true);
  };

  finishCreateGateway = () => {
    this.setCreateGateway(false);
  };

  // ============ МЕТОДЫ ДЛЯ IS_CREATING (общий статус) ============
  
  setCreateTask = (value: boolean) => {
    this.updateState({ createTask: value });
  };

  startCreateTask = () => {
    this.setCreateTask(true);
  };

  finishCreateTask = () => {
    this.setCreateTask(false);
  };

  // ============ МЕТОДЫ ДЛЯ IS_CREATING (общий статус) ============
  
  setindIcationCreationPointer = (value: boolean) => {
    this.updateState({ indicationCreationPointer: value });
  };

  startIndicationCreationPointer = () => {
    this.setindIcationCreationPointer(false);
  };

  finishIndicationCreationPointer = () => {
    this.setindIcationCreationPointer(false);
  };

  // ============ МЕТОДЫ ДЛЯ IS_CREATING (общий статус) ============
  
  setDeleteElement = (value: boolean) => {
    this.updateState({ deleteElement: value });
  };

  startDeleteElement = () => {
    this.setDeleteElement(true);
  };

  finishDeleteElement = () => {
    this.setDeleteElement(false);
  };

  setElementsOnCanvas = (value: interfaces.ElementImageTemplate) => {
    const current = this.state$.value;
    let elementsOnCanvasCopy = [value, ...current.elementsOnCanvas];
    elementsOnCanvasCopy[0] = value;
    
    this.state$.next({
      ...current,
      elementsOnCanvas: elementsOnCanvasCopy
    });
  };

  // =====================
  setElementImageTemplates = (value: interfaces.ElementImageTemplates) => {
    this.updateState({ elementImageTemplates: value });
  };

  startElementImageTemplates = () => {
    this.setElementImageTemplates(initialStateElementObjects);
  };

  setProcessMap = (value: { elements: any[] }) => {
    this.processMapSubject.next(value);
  };

  // ============ КОМПЛЕКСНЫЕ МЕТОДЫ ============
  
  // Запуск полного процесса создания
  startFullCreationProcess = () => {
    this.startDeleteElement();
    this.startElementImageTemplates();
  };

  // Сброс всех состояний создания
  resetAllCreationStates = () => {
    this.updateState({
        elementImageTemplates: {},
        elementsOnCanvas: [],
        createStartEvent: false,
        createEndEvent: false,
        createGateway: false,
        createTask: false,
        indicationCreationPointer: false,
        deleteElement: false
    });
    // this.addNotification('🔄 Все состояния создания сброшены');
  };

  // ============ ВСПОМОГАТЕЛЬНЫЕ МЕТОДЫ ============
  
  private updateState = (partial: Partial<AppState>) => {
    const current = this.state$.value;
    this.state$.next({
      ...current,
      ...partial,
    });
  };

  getCurrentState = (): AppState => {
    return this.state$.value;
  };
}

export const appStore = new AppStore();