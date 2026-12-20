import logo from './logo.svg';
import './App.sass';
import React, {Component, createRef} from 'react';

import * as images from './images';

import { Subscription } from 'rxjs';
import { appStore } from './store/appStore';

import * as interfaces from './interfaces';

import PanelElements from './component/panel/PanelElements/panel_elements';
import ButtonSendSchema from './component/button/ButtonSendSchema/button_send_schema';
import PanelToolField from './component/panel/PanelToolField/panel_tool_field';
import PanelElementSettings from './component/panel/PanelElementSettings/PanelElementSettings';
import PanelTaskTypes from './component/panel/PanelTaskTypes/panel_task_types';
import PanelSchemaSettings from './component/panel/PanelSchemaSettings/panel_schema_settings';

const MENU_WIDTH = 320;
const GRID_SIZE = 4;

// Генератор уникальных id для элементов и указателей
let uidCounter = 1;
const nextUid = () => uidCounter++;

type AnyCanvasEl = any; // (interfaces.ElementImageTemplate | interfaces.Pointer)

class App extends Component<{}, interfaces.AppState> {

  private canvasRef = React.createRef<HTMLCanvasElement>();
  private containerRef = React.createRef<HTMLDivElement>();
  private panelElementsRef = React.createRef<HTMLDivElement>();
  private toolFieldRef = React.createRef<HTMLDivElement>();
  private addPointerRef = React.createRef<HTMLDivElement>();
  private delElementRef = React.createRef<HTMLDivElement>();
  private imagesLoaded: boolean;
  private subscriptions: Subscription[] = [];
  private syncProcessMap = (elements: any[]) => {
    const map = { elements: [...elements] };
    this.setState({ processMap: map } as any);
    appStore.setProcessMap(map);
  };

  private resizeObserver?: ResizeObserver;

  constructor(props: interfaces.AppProps) {
    super(props);
    this.imagesLoaded = false;

    this.state = {
      elementImageTemplates: {},
      elementsOnCanvas: [],
      mouseX: 0,
      mouseY: 0,
      isMouseDown: false,
      devicePixelRatio: 1,
      selectedElement: {
        type: 'element',
        uid: 0,
        name: 'start_event',
        id: 0,
        active: false,
        width: 40,
        height: 40,
        x: 200,
        y: 200,
        img: '',
        dragging: false,
        imageObject: null
      },
      selectedElementIndex: 0,
      isDragging: false,
      dragOffset: { x: 0, y: 0 },
      createPointer: false,
      startPointer: { x: 0, y: 0 },
      endPointer: { x: 0, y: 0 },
      endDrawingPointerLine: false,
      isLoadedCanvas: false,
      isLoadedTemplates: false,
      pointerStartUid: undefined,
      elementMenuOpen: false,
      functionalMenuUid: null,
      processMap: { elements: [] },
    };

    this.handleMouseMove   =          this.handleMouseMove.bind(this);
    this.handleMouseDown   =          this.handleMouseDown.bind(this);
    this.handleMouseUp     =          this.handleMouseUp.bind(this);
    this.handleMouseLeave  =          this.handleMouseLeave.bind(this);
    this.addStartEvent     =          this.addStartEvent.bind(this);
    this.addEndEvent       =          this.addEndEvent.bind(this);
    this.addTaskEvent      =          this.addTaskEvent.bind(this);
    this.addGatewayEvent   =          this.addGatewayEvent.bind(this);
    this.indicationCreationPointer =  this.indicationCreationPointer.bind(this);
    this.deleteElement     =          this.deleteElement.bind(this);
    this.drawPointer       =          this.drawPointer.bind(this);
    this.coordinatesSettingArrow =    this.coordinatesSettingArrow.bind(this);
    this.isElementImageTemplate =     this.isElementImageTemplate.bind(this);

    appStore.startFullCreationProcess();
  }

  // =================== утилиты ===================

  private snapToGrid(value: number): number {
    return Math.round(value / GRID_SIZE) * GRID_SIZE;
  }

  // Геометрия элемента без учёта «активного» шаблона (+10px и сдвиг на -5),
  // чтобы стрелки не дёргались при активации/деактивации элемента.
  private getStableRect(el: any): { x: number; y: number; width: number; height: number } {
    let x = el.x;
    let y = el.y;
    let width = el.width;
    let height = el.height;
    if (el.active) {
      x += 5;
      y += 5;
      width -= 10;
      height -= 10;
    }
    return {
      x: this.snapToGrid(x),
      y: this.snapToGrid(y),
      width,
      height,
    };
  }

  // Возвращает «неактивное» представление элемента для UI/настроек
  private getInactiveElement(el: any): any {
    if (!el || el.type !== 'element' || el.active !== true) return el;

    let inactiveTemplate: any;
    let activeTemplate: any;
    for (let key in this.state.elementImageTemplates) {
      const t = this.state.elementImageTemplates[key];
      if (t.id === el.id - 1) inactiveTemplate = t;
      if (t.id === el.id) activeTemplate = t;
    }
    if (!inactiveTemplate) return el;

    const name = activeTemplate && el.name === activeTemplate.name
      ? inactiveTemplate.name
      : el.name;

    return {
      ...el,
      name,
      id: inactiveTemplate.id,
      active: false,
      img: inactiveTemplate.img,
    };
  }

  private getElementByUid(uid: number): AnyCanvasEl | undefined {
    return this.state.elementsOnCanvas.find((el: any) => el.uid === uid);
  }

  private isImageEl(el: any): boolean {
    return el && el.type === 'element' && 'x' in el && 'width' in el;
  }

  private isTaskElement(el: any): boolean {
    return el && el.type === 'element' &&
      (el.name === 'task' || el.name === 'task_active');
  }

  private getTaskGearRect(el: any): { x: number; y: number; width: number; height: number } {
    const size = 22;
    const cx = el.x + el.width - 10;
    const cy = Math.max(size / 2 + 2, el.y - 13);
    return {
      x: cx - size / 2,
      y: cy - size / 2,
      width: size,
      height: size,
    };
  }

  private getTaskGearAtPosition(): any | undefined {
    const { mouseX, mouseY, elementsOnCanvas } = this.state;
    for (let i = 0; i < elementsOnCanvas.length; i++) {
      const el: any = elementsOnCanvas[i];
      if (!this.isTaskElement(el)) continue;
      const rect = this.getTaskGearRect(el);
      if (mouseX >= rect.x && mouseX <= rect.x + rect.width &&
          mouseY >= rect.y && mouseY <= rect.y + rect.height) {
        return el;
      }
    }
    return undefined;
  }

  private getFunctionalTypeLabel(el: any): string {
    switch (el && el.functionalType) {
      case 'api_request': return 'Запрос к API';
      case 'db_request': return 'Запрос к БД';
      case 'functional_handler': return 'ФО';
      default: return '';
    }
  }

  preloadImages(): Promise<void> {
    const promises: Promise<void>[] = [];
    for (let key in this.state.elementImageTemplates) {
      const promise = new Promise<void>((resolve) => {
        const img = new Image();
        img.src = this.state.elementImageTemplates[key].img;
        img.onload = () => {
          this.state.elementImageTemplates[key].imageObject = img;
          resolve();
        };
        img.onerror = () => {
          console.error(`Ошибка загрузки: ${key}`);
          resolve();
        };
      });
      promises.push(promise);
    }
    return Promise.all(promises).then(() => { this.imagesLoaded = true; });
  }

  addElementsToStorage(objElem: interfaces.ElementImageTemplate) {
    const el = { ...objElem, uid: nextUid() };
    el.x = this.snapToGrid(el.x);
    el.y = this.snapToGrid(el.y);
    this.setState(
      (prevState) => ({
        elementsOnCanvas: [...prevState.elementsOnCanvas, el],
      }),
      () => {
        this.syncProcessMap(this.state.elementsOnCanvas);
      }
    );
  }

  private addElementOnce = (objElem: interfaces.ElementImageTemplate) => {
    const el = { ...objElem, uid: nextUid() };
    el.x = this.snapToGrid(el.x);
    el.y = this.snapToGrid(el.y);
    this.setState((prevState) => {
      const exists = prevState.elementsOnCanvas.some(
        (existing: any) => existing.name === objElem.name
      );
      if (exists) {
        return null
      };
      return { elementsOnCanvas: [...prevState.elementsOnCanvas, el] };
    }, () => {
      this.syncProcessMap(this.state.elementsOnCanvas);
    });
  };

  isElementImageTemplate(el: any): el is interfaces.ElementImageTemplate {
    return el && typeof el.name === 'string';
  }

  // =================== маршрутизация указателей ===================

  /**
   * Строит ортогональный маршрут между двумя элементами.
   * Возвращает массив точек [x, y]. Первая — выход из источника,
   * последняя — точка у цели (там будет наконечник стрелки).
   */
  computeRoute(from: any, to: any): [number, number][] {
    const fs = this.getStableRect(from);
    const ts = this.getStableRect(to);
    const fromCx = fs.x + fs.width / 2;
    const fromCy = fs.y + fs.height / 2;
    const toCx   = ts.x + ts.width   / 2;
    const toCy   = ts.y + ts.height  / 2;

    const fromLeft = this.snapToGrid(from.x);
    const fromRight = this.snapToGrid(from.x + from.width);
    const fromTop = this.snapToGrid(from.y);
    const fromBottom = this.snapToGrid(from.y + from.height);
    const fromCenterY = this.snapToGrid(from.y + from.height / 2);

    const toLeft = this.snapToGrid(to.x);
    const toRight = this.snapToGrid(to.x + to.width);
    const toTop = this.snapToGrid(to.y);
    const toBottom = this.snapToGrid(to.y + to.height);
    const toCenterY = this.snapToGrid(to.y + to.height / 2);

    const dx = toCx - fromCx;
    const dy = toCy - fromCy;

    let sx: number, sy: number, ex: number, ey: number;

    if (Math.abs(dx) >= Math.abs(dy)) {
      // Горизонтальное доминирование: изгиб считаем по стабильной геометрии
      if (dx >= 0) {
        sx = fromRight; sy = fromCenterY;
        ex = toLeft;    ey = toCenterY;
        const midX = this.snapToGrid((fs.x + fs.width + ts.x) / 2);
        return [[sx, sy], [midX, sy], [midX, ey], [ex, ey]];
      } else {
        sx = fromLeft;  sy = fromCenterY;
        ex = toRight;   ey = toCenterY;
        const midX = this.snapToGrid((fs.x + ts.x + ts.width) / 2);
        return [[sx, sy], [midX, sy], [midX, ey], [ex, ey]];
      }
    } else {
      // Вертикальное доминирование: изгиб считаем по стабильной геометрии
      if (dy >= 0) {
        sx = this.snapToGrid(from.x + from.width / 2); sy = fromBottom;
        ex = this.snapToGrid(to.x + to.width / 2);     ey = toTop;
        const midY = this.snapToGrid((fs.y + fs.height + ts.y) / 2);
        return [[sx, sy], [sx, midY], [ex, midY], [ex, ey]];
      } else {
        sx = this.snapToGrid(from.x + from.width / 2); sy = fromTop;
        ex = this.snapToGrid(to.x + to.width / 2);     ey = toBottom;
        const midY = this.snapToGrid((fs.y + ts.y + ts.height) / 2);
        return [[sx, sy], [sx, midY], [ex, midY], [ex, ey]];
      }
    }
  }

  drawArrowHead(ctx: any, fromX: number, fromY: number, toX: number, toY: number) {
    const len = 12;
    const angle = Math.atan2(toY - fromY, toX - fromX);
    ctx.beginPath();
    ctx.moveTo(toX, toY);
    ctx.lineTo(toX - len * Math.cos(angle - Math.PI / 7),
               toY - len * Math.sin(angle - Math.PI / 7));
    ctx.moveTo(toX, toY);
    ctx.lineTo(toX - len * Math.cos(angle + Math.PI / 7),
               toY - len * Math.sin(angle + Math.PI / 7));
    ctx.stroke();
  }

  // =================== мышь ===================

  handleMouseMove(e: any) {
    this.updateMousePosition(e);
    const canvas: any = this.canvasRef.current;

    const draggingIndex = this.state.elementsOnCanvas.findIndex(
      (el: any) => el && el.dragging === true && el.type === 'element'
    );

    if (draggingIndex === -1) return;

    this.hiddenToolbar();
    const updatedElements: AnyCanvasEl[] = [...this.state.elementsOnCanvas];
    const dragOffset: interfaces.Coordinates = this.state.dragOffset;
    const element: any = updatedElements[draggingIndex];

    if (!element || !('width' in element)) return;

    const maxX = Math.floor((canvas.width  - element.width)  / GRID_SIZE) * GRID_SIZE;
    const maxY = Math.floor((canvas.height - element.height) / GRID_SIZE) * GRID_SIZE;
    const newX = Math.max(0, Math.min(this.snapToGrid(this.state.mouseX - dragOffset.x), maxX));
    const newY = Math.max(0, Math.min(this.snapToGrid(this.state.mouseY - dragOffset.y), maxY));

    // Меняем только сам элемент. Указатели не трогаем — они
    // пересчитываются в draw() из актуальных позиций элементов.
    const elementsOnCanvasCopy = updatedElements.map((el: any, i: number) => {
      if (i === draggingIndex) {
        return { ...el, x: newX, y: newY };
      }
      return el;
    });

    this.setState({ elementsOnCanvas: elementsOnCanvasCopy });
  }

  handleMenuClose = () => {
    this.setState({ elementMenuOpen: false }, () => this.handleResize());
  };

  handleElementUpdate = (patch: Partial<interfaces.ElementImageTemplate>) => {
    const sel: any = this.state.selectedElement;
    if (!sel || sel.uid == null) return;

    const idx = this.state.elementsOnCanvas.findIndex(
      (el: any) => el.uid === sel.uid
    );
    if (idx === -1) return;

    const current: any = this.state.elementsOnCanvas[idx];
    if (current.type !== 'element' && current.type !== 'pointer') return;

    const updatedElement: any = {
      ...current,
      ...patch,
    };
    if (patch.x !== undefined) updatedElement.x = this.snapToGrid(updatedElement.x);
    if (patch.y !== undefined) updatedElement.y = this.snapToGrid(updatedElement.y);

    const updated = [...this.state.elementsOnCanvas];
    updated[idx] = updatedElement;

    this.setState({
      elementsOnCanvas: updated,
      selectedElement: current.type === 'element'
        ? this.getInactiveElement(updatedElement)
        : updatedElement,
    });
  };

  // deactivationOfTheElement(changeable_element: any) {
  //   const el = this.state.elementsOnCanvas.find(
  //     (e: any) => e && e.uid === changeable_element.uid
  //   );
  //   if (!el) return changeable_element;

  //   if ('id' in el) {
  //     const indexChange = el.id - 1;
  //     for (let key in this.state.elementImageTemplates) {
  //       if (this.state.elementImageTemplates[key].id === indexChange) {
  //         return this.changeTypeElement(el, indexChange, key, true); // ← false
  //       }
  //     }
  //     return el;
  //   }
  // }

  deactivationOfTheElement(changeable_element: any) {
    const el = this.state.elementsOnCanvas.find(
      (e: any) => e && e.uid === changeable_element.uid
    );
    if (!el) return changeable_element;

    // Ключевое: деактивируем, только если реально активен
    if (!('active' in el) || el.active !== true) {
      return el;
    }

    if ('id' in el) {
      const indexChange = el.id - 1;
      for (let key in this.state.elementImageTemplates) {
        if (this.state.elementImageTemplates[key].id === indexChange) {
          return this.changeTypeElement(el, el.id, key, false); // ← false
        }
      }
      return el;
    }
    return el;
  }

  handleFunctionalTypeSelect = (type: interfaces.FunctionalType) => {
    const uid = this.state.functionalMenuUid;
    if (uid == null) return;

    const updated = this.state.elementsOnCanvas.map((el: any) =>
      el && el.uid === uid ? { ...el, functionalType: type } : el
    );

    let selectedElement = this.state.selectedElement as any;
    const sel: any = this.state.selectedElement;
    if (sel && sel.uid === uid && sel.type === 'element') {
      const updatedEl = updated.find((el: any) => el && el.uid === uid);
      selectedElement = this.getInactiveElement(updatedEl);
    }

    this.setState(
      {
        elementsOnCanvas: updated,
        functionalMenuUid: null,
        selectedElement,
      },
      () => this.syncProcessMap(this.state.elementsOnCanvas)
    );
  };

  handleMouseDown(e: any) {
    const gearElement = this.getTaskGearAtPosition();
    if (gearElement) {
      this.hiddenToolbar();
      const elementsCopy: any[] = [...this.state.elementsOnCanvas];
      const gearIndex = elementsCopy.findIndex(
        (el: any) => el && el.uid === gearElement.uid
      );
      const wasActive = gearElement.active === true;
      let selectedElement = this.state.selectedElement;

      if (!wasActive && gearIndex !== -1) {
        elementsCopy.forEach((el: any, i: number) => {
          if (i === gearIndex) return;
          if (el && el.type === 'element' && el.active === true) {
            for (let key in this.state.elementImageTemplates) {
              if (this.state.elementImageTemplates[key].id === (el.id - 1)) {
                const reverted = this.changeTypeElement(el, el.id, key, false);
                reverted.uid = el.uid;
                elementsCopy[i] = reverted;
              }
            }
          }
        });

        const target: any = elementsCopy[gearIndex];
        const activeTemplateId = target.id + 1;
        for (let key in this.state.elementImageTemplates) {
          if (this.state.elementImageTemplates[key].id === activeTemplateId) {
            const activeEl = this.changeTypeElement(target, activeTemplateId, key, true);
            activeEl.uid = target.uid;
            elementsCopy[gearIndex] = activeEl;
            selectedElement = this.getInactiveElement(activeEl);
          }
        }
      } else {
        this.hiddenToolbar();
      }

      this.setState({
        elementsOnCanvas: elementsCopy,
        functionalMenuUid: gearElement.uid,
        selectedElement,
        isDragging: false,
        dragOffset: { x: 0, y: 0 },
      });
      return;
    }

    const elementIndex = this.getElementAtPosition();
    const clickedElement = this.state.elementsOnCanvas[elementIndex];

    if (typeof clickedElement !== 'undefined') {
      const isElement = clickedElement.type === 'element';
      // Если end_event НЕ должен открывать меню — добавь:
      // const isElement = clickedElement.type === 'element'
      //   && clickedElement.name !== 'end_event';

      const alreadyOpen = this.state.elementMenuOpen;
      const shouldOpen = isElement;

      this.setState(
        {
          selectedElement: this.getInactiveElement(clickedElement),
          selectedElementIndex: elementIndex,
          elementMenuOpen: shouldOpen,
          functionalMenuUid: null,
        },
        () => {
          if (shouldOpen !== alreadyOpen) this.handleResize();
          switch (e.button) {
            case 0: this.handleLeftClick(elementIndex); break;
            case 2: this.handleRightClick(clickedElement); break;
          }
        }
      );
    } else {
      const pointerIndex = this.getPointerAtPosition();
      const clickedPointer: any = pointerIndex !== -1
        ? this.state.elementsOnCanvas[pointerIndex]
        : undefined;

      this.hiddenToolbar();
      this.setState({ isDragging: false, dragOffset: { x: 0, y: 0 } });

      const updateElementsOnCanvas = this.state.elementsOnCanvas.map((el: any) => {
        if ('active' in el && el.active === true) {
          return this.deactivationOfTheElement(el);
        }
        return el;
      });

      if (clickedPointer && clickedPointer.type === 'pointer') {
        const alreadyOpen = this.state.elementMenuOpen;
        this.setState({
          selectedElement: clickedPointer,
          selectedElementIndex: pointerIndex,
          elementMenuOpen: true,
          functionalMenuUid: null,
          elementsOnCanvas: updateElementsOnCanvas,
        }, () => {
          if (!alreadyOpen) this.handleResize();
        });
      } else if (this.state.elementMenuOpen || this.state.functionalMenuUid != null) {
        const wasMenuOpen = this.state.elementMenuOpen;
        this.setState({
          elementMenuOpen: false,
          functionalMenuUid: null,
          elementsOnCanvas: updateElementsOnCanvas
        }, () => {
          if (wasMenuOpen) this.handleResize();
        });
      }
    }

    if (elementIndex !== -1) {
      const element: any = this.state.elementsOnCanvas[elementIndex];
      if (element && 'x' in element) {
        this.setState({
          isDragging: true,
          dragOffset: {
            x: this.state.mouseX - element.x,
            y: this.state.mouseY - element.y
          }
        });
      }

      this.setState({
        elementsOnCanvas: this.state.elementsOnCanvas.map((el: any, i: number) => {
          if (i === elementIndex && el.type === 'element') {
            return { ...el, dragging: true };
          }
          return el;
        })
      });
    }
  }

  handleMouseUp() {
    const updated = this.state.elementsOnCanvas.map((el: any) =>
      el && el.type === 'element' && el.dragging ? { ...el, dragging: false } : el
    );
    this.setState({ isDragging: false, elementsOnCanvas: updated });
  }

  handleMouseLeave() { this.handleMouseUp(); }

  updateCanvasSize = () => {
    const canvas = this.canvasRef.current;
    if (!canvas) return;
    const container = this.containerRef.current;
    const width  = container ? container.clientWidth : window.innerWidth;
    const height = window.innerHeight;
    const dpr = window.devicePixelRatio || 1;

    canvas.style.width  = width  + 'px';
    canvas.style.height = height + 'px';
    canvas.width  = width  * dpr;
    canvas.height = height * dpr;

    const ctx: any = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    this.setState({ devicePixelRatio: dpr }, () => this.draw());
  }

  // =================== рисование ===================

  draw = () => {
    const canvas: any = this.canvasRef.current;
    if (!canvas) return;
    const ctx: any = canvas.getContext('2d');
    if (!ctx) return;

    const displayWidth  = parseInt(canvas.style.width);
    const displayHeight = parseInt(canvas.style.height);
    ctx.clearRect(0, 0, displayWidth, displayHeight);

    if (!this.imagesLoaded) return;

    const byUid = new Map<number, any>();
    this.state.elementsOnCanvas.forEach((el: any) => {
      if (el && el.uid != null) byUid.set(el.uid, el);
    });

    // console.log(this.state.elementsOnCanvas);

    // 1) Указатели — под элементами
    this.state.elementsOnCanvas.forEach((e: any) => {
      if (e.type !== 'pointer') return;
      const from = byUid.get(e.fromUid);
      const to   = byUid.get(e.toUid);
      if (!from || !to) return;
      if (!('x' in from) || !('x' in to)) return;

      const sel: any = this.state.selectedElement;
      const isSelected = this.state.elementMenuOpen &&
        sel && sel.type === 'pointer' && sel.uid === e.uid;

      const points = this.computeRoute(from, to);
      ctx.save();
      ctx.beginPath();
      ctx.strokeStyle = isSelected ? '#00BFFF' : '#000000';
      ctx.lineWidth = isSelected ? 3 : 2;
      ctx.lineJoin = 'round';
      ctx.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i][0], points[i][1]);
      }
      ctx.stroke();

      const last = points[points.length - 1];
      const prev = points[points.length - 2];
      this.drawArrowHead(ctx, prev[0], prev[1], last[0], last[1]);
      ctx.restore();
    });

    // 2) Элементы — поверх
    this.state.elementsOnCanvas.forEach((e: any) => {
      if (e.type !== 'element') return;
      if ('imageObject' in e && e.imageObject) {
        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(e.imageObject, e.x, e.y, e.width, e.height);
        ctx.restore();
      }
    });

    // 2.1) Шестерёнка и тип функционального элемента task
    this.state.elementsOnCanvas.forEach((e: any) => {
      if (!this.isTaskElement(e)) return;

      const label = this.getFunctionalTypeLabel(e);
      if (label) {
        ctx.save();
        ctx.font = '600 11px sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillStyle = '#000000';
        ctx.fillText(label, e.x + 6, e.y + 6, e.width - 12);
        ctx.restore();
      }

      const rect = this.getTaskGearRect(e);
      ctx.save();
      ctx.fillStyle = '#333333';
      ctx.font = '18px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('\u2699\uFE0E', rect.x + rect.width / 2, rect.y + rect.height / 2);
      ctx.restore();
    });

    // 3) «Резиновая» линия при создании указателя
    if (this.state.createPointer) this.drawPointer();
  }

  getElementAtPosition() {
    const { elementsOnCanvas } = this.state;
    return elementsOnCanvas.findIndex((element: any) => {
      if (element.type !== 'element') {return false};
      if ('x' in element) {
        return this.state.mouseX >= element.x &&
               this.state.mouseX <= element.x + element.width &&
               this.state.mouseY >= element.y &&
               this.state.mouseY <= element.y + element.height;
      }
      return false;
    });
  }

  private distanceToSegment(
    px: number, py: number,
    x1: number, y1: number,
    x2: number, y2: number
  ): number {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    let t = 0;
    if (lenSq > 0) {
      t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
      t = Math.max(0, Math.min(1, t));
    }
    const cx = x1 + t * dx;
    const cy = y1 + t * dy;
    return Math.hypot(px - cx, py - cy);
  }

  private getPointerAtPosition(): number {
    const threshold = 8;
    const { mouseX, mouseY, elementsOnCanvas } = this.state;
    const elementsByUid = new Map<number, any>();
    elementsOnCanvas.forEach((el: any) => {
      if (el && el.uid != null) elementsByUid.set(el.uid, el);
    });

    for (let index = 0; index < elementsOnCanvas.length; index++) {
      const el: any = elementsOnCanvas[index];
      if (!el || el.type !== 'pointer') continue;
      const from = elementsByUid.get(el.fromUid);
      const to = elementsByUid.get(el.toUid);
      if (!from || !to || !('x' in from) || !('x' in to)) continue;

      const points = this.computeRoute(from, to);
      for (let i = 1; i < points.length; i++) {
        const dist = this.distanceToSegment(
          mouseX, mouseY,
          points[i - 1][0], points[i - 1][1],
          points[i][0], points[i][1]
        );
        if (dist <= threshold) {
          return index;
        }
      }
    }
    return -1;
  }

  reducingPosition(x: number, y: number) { return { r_x: x - 5, r_y: y - 5 }; }
  addingPosition(x: number, y: number)   { return { a_x: x + 5, a_y: y + 5 }; }

  changeTypeElement(el: interfaces.ElementImageTemplate, index_change: number, key: string, active: boolean) {
    const template = this.state.elementImageTemplates[key];
    if (!template) return el;

    let { x, y } = el;
    if (index_change % 2) {
      x = active ? x - 5 : x + 5;
      y = active ? y - 5 : y + 5;
    } else {
      x = active ? x + 5 : x - 5;
      y = active ? y + 5 : y - 5;
    }

    x = this.snapToGrid(x);
    y = this.snapToGrid(y);

    // копия, а не мутация шаблона; uid сохраняем; dragging всегда false
    const result: any = { ...template, x, y, dragging: active, uid: el.uid };
    if (el.functionalType !== undefined) result.functionalType = el.functionalType;
    if (el.template !== undefined) result.template = el.template;
    return result;
  }

  coordinatesSettingArrow(el: interfaces.ElementImageTemplate) {
    let xAxisCoordinateWidthShape = el.x + (el.width  / 2);
    let yAxisCoordinateWidthShape = el.y + (el.height / 2);
    console.log(66);
    if ((this.state.mouseX >= (xAxisCoordinateWidthShape - ((el.height / 2) / 2)) &&
         this.state.mouseX <= (xAxisCoordinateWidthShape + ((el.height / 2) / 2))) &&
         this.state.mouseY <= yAxisCoordinateWidthShape) {
      return [xAxisCoordinateWidthShape, (el.y + 10)];
    }
    if ((this.state.mouseX >= (xAxisCoordinateWidthShape - ((el.height / 2) / 2)) &&
         this.state.mouseX <= (xAxisCoordinateWidthShape + ((el.height / 2) / 2))) &&
         this.state.mouseY >= yAxisCoordinateWidthShape) {
      return [xAxisCoordinateWidthShape, ((yAxisCoordinateWidthShape + (el.height / 2)) - 10)];
    }
    if (this.state.mouseX <= (xAxisCoordinateWidthShape - ((el.height / 2) / 2))) {
      return [(el.x + 10), yAxisCoordinateWidthShape];
    }
    if (this.state.mouseX >= (xAxisCoordinateWidthShape - ((el.height / 2) / 2))) {
      return [((el.x + el.width) - 10), yAxisCoordinateWidthShape];
    }
    return [];
  }

  handleLeftClick = (index: number) => {
    const elementsOnCanvasCopy: any[] = [...this.state.elementsOnCanvas];
    let clickedUid: number | undefined;

    elementsOnCanvasCopy.forEach((el: any, el_i: number) => {
      if (el.type !== 'element') return;

      if (el_i === index) {
        if ('active' in el && el.active === true) {
          // Повторный клик по активному элементу — оставляем активным
          this.displayingToolbar(el);
          clickedUid = el.uid;
          return;
        }

        const activeTemplateId = el.id + 1;
        for (let key in this.state.elementImageTemplates) {
          if (this.state.elementImageTemplates[key].id === activeTemplateId) {
            this.displayingToolbar(el);

            const newEl = this.changeTypeElement(el, activeTemplateId, key, true);
            newEl.uid = el.uid; // сохраняем uid при замене на шаблон
            elementsOnCanvasCopy[el_i] = newEl;
            clickedUid = newEl.uid;
          }
        }
      } else {
        if ('active' in el && el.active === true) {
          for (let key in this.state.elementImageTemplates) {
            if (this.state.elementImageTemplates[key].id === (el.id - 1)) {
              const reverted = this.changeTypeElement(el, el.id, key, false);
              reverted.uid = el.uid;
              elementsOnCanvasCopy[el_i] = reverted;
            }
          }
        }
      }
    });

    if (this.state.createPointer && this.state.pointerStartUid != null &&
        clickedUid != null && this.state.pointerStartUid !== clickedUid) {
      elementsOnCanvasCopy.push({
        type: 'pointer',
        uid: nextUid(),
        fromUid: this.state.pointerStartUid,
        toUid: clickedUid,
      });
    }
    if (this.state.createPointer) {
      appStore.setindIcationCreationPointer(false);
    }

    this.setState(
      {
        elementsOnCanvas: elementsOnCanvasCopy,
        pointerStartUid: undefined,
      },
      () => {
        this.syncProcessMap(this.state.elementsOnCanvas);
      }
    );
  };

  handleRightClick = (element: any) => { this.setState({ selectedElement: this.getInactiveElement(element) }); };

  handleResize = () => { this.updateCanvasSize(); }

  addStartEvent () {
    this.addElementOnce(this.state.elementImageTemplates.startEvent);
    this.draw();
  }
  addEndEvent () {
    this.addElementOnce(this.state.elementImageTemplates.endEvent);
    this.draw();
  }
  addTaskEvent() {
    const elements = this.state.elementsOnCanvas || [];
    const lastElementInStorage: any = elements.length > 0 ? elements[elements.length - 1] : null;
    const taskTemplate = this.state.elementImageTemplates?.task;
    if (!taskTemplate) { console.error('Шаблон задачи не найден'); return; }

    let insertElement: any = { ...taskTemplate };
    if (lastElementInStorage && typeof lastElementInStorage === 'object' && 'name' in lastElementInStorage) {
      if (lastElementInStorage.name === 'start_event') {
        insertElement.x = (lastElementInStorage.x + lastElementInStorage.width) + 20;
        insertElement.y = (lastElementInStorage.y - (insertElement.height - lastElementInStorage.height) / 2);
      } else {
        insertElement.x = (lastElementInStorage.x + lastElementInStorage.width) + 20;
        insertElement.y = lastElementInStorage.y;
      }
    } else {
      insertElement.x = 100;
      insertElement.y = 100;
    }
    this.addElementsToStorage(insertElement);
    this.draw();
  }
  addGatewayEvent () {
    this.addElementOnce(this.state.elementImageTemplates.gateway);
    this.draw();
  }

  updateMousePosition (e: React.MouseEvent<HTMLCanvasElement> | MouseEvent) {
    const canvas = this.canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX / this.state.devicePixelRatio;
    const y = (e.clientY - rect.top)  * scaleY / this.state.devicePixelRatio;
    this.setState({ mouseX: x, mouseY: y });
  }

  displayingToolbar(el: any) {
    const toolField = this.toolFieldRef.current;
    if (toolField) {
      toolField.style.display = 'block';
      if ('y' in el && 'x' in el && 'width' in el) {
        toolField.style.top  = `${el.y - 5}px`;
        toolField.style.left = `${el.x + el.width + 20}px`;
      }
    }
  }

  hiddenToolbar() {
    const toolField = this.toolFieldRef.current;
    if (toolField) toolField.style.display = 'none';
  }

  indicationCreationPointer() {
    const sel: any = this.state.selectedElement;
    if (sel && 'x' in sel && 'width' in sel) {
      this.setState({
        endDrawingPointerLine: false,
        createPointer: true,
        pointerStartUid: sel.uid,
        startPointer: {
          x: this.snapToGrid(sel.x + sel.width),
          y: this.snapToGrid(sel.y + (sel.height / 2))
        }
      });
    }
  }

  deleteElement() {
    const idx = this.state.selectedElementIndex;
    const target: any = this.state.elementsOnCanvas[idx];
    if (!target || target.uid == null) return;

    let copy = [...this.state.elementsOnCanvas];
    copy.splice(idx, 1);

    if (target.type === 'element') {
      copy = copy.filter(
        (el: any) =>
          !(el.type === 'pointer' &&
            (el.fromUid === target.uid || el.toUid === target.uid))
      );
    }

    this.setState(
      {
        elementsOnCanvas: copy,
        elementMenuOpen: false,
      },
      () => {
        this.syncProcessMap(this.state.elementsOnCanvas);
        this.handleResize();
      }
    );

    this.hiddenToolbar();
  }

  calcStartPositionPointer() {
    const sel: any = this.state.selectedElement;
    if (sel && 'x' in sel) {
      this.setState({
        startPointer: {
          x: this.snapToGrid(sel.x + sel.width),
          y: this.snapToGrid(sel.y + (sel.height / 2))
        }
      });
    }
  }

  drawPointer() {
    const canvas = this.canvasRef.current;
    if (!canvas) return;
    const ctx: any = canvas.getContext('2d');
    if (!ctx) return;

    const startX = this.snapToGrid(this.state.startPointer.x);
    const startY = this.snapToGrid(this.state.startPointer.y);
    const mouseX = this.snapToGrid(this.state.mouseX);
    const mouseY = this.snapToGrid(this.state.mouseY);
    ctx.save();
    ctx.beginPath();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.moveTo(startX, startY);
    if (!this.state.endDrawingPointerLine) {
      // «Резиновая» линия — тоже ортогональная: Г → В
      const midX = this.snapToGrid((startX + mouseX) / 2);
      ctx.lineTo(midX, startY);
      ctx.lineTo(midX, mouseY);
      ctx.lineTo(mouseX, mouseY);
    }
    ctx.stroke();
    ctx.restore();
  }

  // =================== lifecycle ===================

  async componentDidMount() {
    this.handleResize();
    window.addEventListener('resize', this.handleResize);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    if (this.containerRef.current) {
      this.resizeObserver.observe(this.containerRef.current);
    }

    const startEventSub = appStore.createStartEvent$.subscribe({
      next: (v) => { if (v === true) {this.addStartEvent(); appStore.finishCreateStartEvent(); } },
      error: (e) => console.error(e)
    });
    const endEventSub = appStore.createEndEvent$.subscribe({
      next: (v) => { if (v === true) { this.addEndEvent(); appStore.finishCreateEndEvent(); } },
      error: (e) => console.error(e)
    });
    const gatewayEventSub = appStore.createGatewayEvent$.subscribe({
      next: (v) => { if (v === true) { this.addGatewayEvent(); appStore.finishCreateGateway(); } },
      error: (e) => console.error(e)
    });
    const taskEventSub = appStore.createTaskEvent$.subscribe({
      next: (v) => { if (v === true) { this.addTaskEvent(); appStore.finishCreateTask(); } },
      error: (e) => console.error(e)
    });
    const indicationCreationPointer = appStore.indicationCreationPointer.subscribe({
      next: (v) => {
        if (v === true) this.indicationCreationPointer();
        else this.setState({ endDrawingPointerLine: true, createPointer: false });
      },
      error: (e) => console.error(e)
    });
    const deleteElement = appStore.deleteElement.subscribe({
      next: (v) => {
        if (v === true) {
          this.deleteElement();
          appStore.setDeleteElement(false);   // <— сброс флага после обработки
        }
      },
      error: (e) => console.error(e)
    });
    const elementsOnCanvas = appStore.elementsOnCanvas.subscribe({
      next: (v) => {
        // При получении из стора — гарантируем uid у всех элементов
        const withUids = (v || []).map((el: any) =>
          el.uid != null ? el : { ...el, uid: nextUid() }
        );
        this.setState({ elementsOnCanvas: withUids, isLoadedCanvas: true });
        this.draw();
      },
      error: (e) => console.error(e)
    });
    const elementImageTemplates = appStore.elementImageTemplates.subscribe({
      next: (v) => this.setState({ elementImageTemplates: v, isLoadedTemplates: true }),
      error: (e) => console.error(e)
    });

    this.subscriptions = [
      startEventSub, endEventSub, gatewayEventSub, taskEventSub,
      indicationCreationPointer, deleteElement, elementsOnCanvas, elementImageTemplates
    ];
  }

  componentWillUnmount() {
    window.removeEventListener('resize', this.handleResize);

    const canvas = this.canvasRef.current;
    if (canvas) {
      canvas.removeEventListener('mousemove',  this.handleMouseMove);
      canvas.removeEventListener('mousedown',  this.handleMouseDown);
      canvas.removeEventListener('mouseup',    this.handleMouseUp);
      canvas.removeEventListener('mouseleave', this.handleMouseLeave);
    }
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  componentDidUpdate(prevProps: any, prevState: interfaces.AppState) {
    if (this.state.isLoadedCanvas && this.state.isLoadedTemplates &&
        Object.keys(this.state.elementImageTemplates).length > 0 &&
        !this.imagesLoaded) {
      this.preloadImages();
    }
    this.draw();
  }

  render() {
  const menuOpen = this.state.elementMenuOpen;
  const functionalMenuElement = this.state.functionalMenuUid != null
    ? this.state.elementsOnCanvas.find(
        (el: any) => el && el.uid === this.state.functionalMenuUid
      )
    : undefined;

  return (
    <div className="App">
      <PanelElements refPanelElementsRefProp={this.panelElementsRef} />

      <div
        ref={this.containerRef}
        style={{
          width: menuOpen ? `calc(100vw - ${MENU_WIDTH}px)` : '100vw',
          height: '100vh',
          display: 'block',
          // transition: 'width 0.2s ease',
        }}
      >
        <canvas
          style={{ display: 'block' }}
          ref={this.canvasRef}
          onMouseDown={this.handleMouseDown}
          onMouseMove={this.handleMouseMove}
          onMouseUp={this.handleMouseUp}
          onMouseLeave={this.handleMouseLeave}
        />
        <PanelToolField
          refToolFieldRef={this.toolFieldRef}
          refAddPointerRef={this.addPointerRef}
          refDelElementRef={this.delElementRef}
        />
        {functionalMenuElement && (
          <PanelTaskTypes
            element={functionalMenuElement}
            onSelect={this.handleFunctionalTypeSelect}
          />
        )}
      </div>

      {menuOpen && (
        <PanelElementSettings
          element={this.state.selectedElement}
          onClose={this.handleMenuClose}
          onUpdate={this.handleElementUpdate}
        />
      )}

      <PanelSchemaSettings />

      {!menuOpen && (
        <div
          style={{
            position: 'fixed',
            top: 20,
            right: 20,
            zIndex: 1000,
          }}
        >
          <ButtonSendSchema />
        </div>
      )}
    </div>
  );
}
}

export default App;