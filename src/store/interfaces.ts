import * as interfaces from '../interfaces';

// Типизация состояния
export interface AppState {
    elementImageTemplates: interfaces.ElementImageTemplates;
    elementsOnCanvas: interfaces.ElementImageTemplate[];

    createStartEvent: boolean;
    createEndEvent: boolean;
    createGateway: boolean;
    createTask: boolean;
    indicationCreationPointer: boolean;
    deleteElement: boolean;
}