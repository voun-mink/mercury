export interface Coordinates {
    x: number,
    y: number 
}

// export interface Pointer {
//     type: string,
//     indexInitiaElement: number,
//     coordinatesOrigin: Coordinates,
//     coordinatesEnd: Coordinates,
//     indexFinalElement: number
// }

export type LogicalElementKind = 'variable' | 'operator' | 'value';

export type FunctionalType =
  | 'api_request'
  | 'db_request'
  | 'functional_handler';

export interface ConditionItem {
  uid: number;
  kind: LogicalElementKind;
  value: string;
}

export interface Pointer {
  type: 'pointer';
  uid: number;
  fromUid: number;   // uid источника
  toUid: number;     // uid цели
  conditions?: ConditionItem[];
}

export interface PointerTemplate {
    type: string,
    indexInitiaElement: number,
    coordinatesOrigin: Coordinates,
    coordinatesEnd: Coordinates,
    indexFinalElement: number
}

// export interface PointerTemplate {
//     type: 'pointer';
//     uid: number;
//     fromUid: number;   // uid источника
//     toUid: number;     // uid цели
// }

// export interface ElementImageTemplate {
//     type: string,
//     name: string,
//     id: number,
//     active: boolean,
//     width: number,
//     height: number,
//     x: number,
//     y: number,
//     img: string,
//     dragging: boolean,
//     imageObject: any
// }

export interface ElementImageTemplate {
    type: string,
    name: string,
    id: number,
    active: boolean,
    width: number,
    height: number,
    x: number,
    y: number,
    img: string,
    dragging: boolean,
    imageObject: any,
    uid?: number,
    template?: string,
    functionalType?: FunctionalType
}

export interface ElementImageTemplates {
    [key: string]: ElementImageTemplate
}

// export interface AppState {
//     elementImageTemplates: ElementImageTemplates,
//     elementsOnCanvas: (ElementImageTemplate | Pointer)[],
//     mouseX: number,
//     mouseY: number,
//     isMouseDown: boolean,
//     devicePixelRatio: number,
//     selectedElement: ElementImageTemplate | Pointer,
//     selectedElementIndex: number,
//     isDragging: boolean,
//     dragOffset: Coordinates,
//     createPointer: boolean,
//     startPointer: Coordinates,
//     endPointer: Coordinates,
//     endDrawingPointerLine: boolean,

//     // indicationCreationPointer: boolean;
//     // deleteElement: boolean;

//     isLoadedCanvas: boolean;
//     isLoadedTemplates: boolean;
// }

export interface AppState {
    elementImageTemplates: ElementImageTemplates,
    elementsOnCanvas: (ElementImageTemplate | Pointer)[],
    mouseX: number,
    mouseY: number,
    isMouseDown: boolean,
    devicePixelRatio: number,
    selectedElement: ElementImageTemplate | Pointer,
    selectedElementIndex: number,
    isDragging: boolean,
    dragOffset: Coordinates,
    createPointer: boolean,
    startPointer: Coordinates,
    endPointer: Coordinates,
    endDrawingPointerLine: boolean,

    // indicationCreationPointer: boolean;
    // deleteElement: boolean;

    isLoadedCanvas: boolean,
    isLoadedTemplates: boolean,
    pointerStartUid?: number,
    elementMenuOpen: boolean,
    functionalMenuUid?: number | null,
    processMap: {
        elements: (ElementImageTemplate | Pointer)[]
    }
}

export interface AppProps {
    elementsOnCanvas:ElementImageTemplate[],
    mouseX: number,
    mouseY: number,
    isMouseDown: boolean,
    devicePixelRatio: number,
    selectedElement: ElementImageTemplate,
    selectedElementIndex: number,
    isDragging: boolean,
    dragOffset: Coordinates,
    createPointer: boolean,
    startPointer: Coordinates,
    endPointer: Coordinates,
    endDrawingPointerLine: boolean
}


export interface ProcessMap {
  elements: (ElementImageTemplate | Pointer)[];
}