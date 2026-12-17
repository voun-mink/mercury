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

const MENU_WIDTH = 320;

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

  private getElementByUid(uid: number): AnyCanvasEl | undefined {
    return this.state.elementsOnCanvas.find((el: any) => el.uid === uid);
  }

  private isImageEl(el: any): boolean {
    return el && el.type === 'element' && 'x' in el && 'width' in el;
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
    const fromCx = from.x + from.width / 2;
    const fromCy = from.y + from.height / 2;
    const toCx   = to.x   + to.width   / 2;
    const toCy   = to.y   + to.height  / 2;

    const dx = toCx - fromCx;
    const dy = toCy - fromCy;

    let sx: number, sy: number, ex: number, ey: number;

    if (Math.abs(dx) >= Math.abs(dy)) {
      // Горизонтальное доминирование
      if (dx >= 0) {
        sx = from.x + from.width; sy = fromCy;
        ex = to.x;                ey = toCy;
      } else {
        sx = from.x;              sy = fromCy;
        ex = to.x + to.width;     ey = toCy;
      }
      const midX = (sx + ex) / 2;
      return [[sx, sy], [midX, sy], [midX, ey], [ex, ey]];
    } else {
      // Вертикальное доминирование
      if (dy >= 0) {
        sx = fromCx; sy = from.y + from.height;
        ex = toCx;   ey = to.y;
      } else {
        sx = fromCx; sy = from.y;
        ex = toCx;   ey = to.y + to.height;
      }
      const midY = (sy + ey) / 2;
      return [[sx, sy], [sx, midY], [ex, midY], [ex, ey]];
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

    const maxX = canvas.width  - element.width;
    const maxY = canvas.height - element.height;
    const newX = Math.max(0, Math.min(this.state.mouseX - dragOffset.x, maxX));
    const newY = Math.max(0, Math.min(this.state.mouseY - dragOffset.y, maxY));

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
    // Меню работает только с элементами, не с указателями
    if (current.type !== 'element') return;

    const updatedElement: interfaces.ElementImageTemplate = {
      ...current,
      ...patch,
    };

    const updated = [...this.state.elementsOnCanvas];
    updated[idx] = updatedElement;

    this.setState({
      elementsOnCanvas: updated,
      selectedElement: updatedElement,
    });
  };

  deactivationOfTheElement = (changeable_element: any) => {
    return this.state.elementsOnCanvas.map((el: any)=>{ 
      if (changeable_element.uid == el.uid) {
        const indexChange = el.id - 1;

        for (let key in this.state.elementImageTemplates) {
          if (this.state.elementImageTemplates[key].id === indexChange) {
            return this.changeTypeElement(el, indexChange, key, true);
          }
        }
      } 
      return el;
    })[0];
  };

  handleMouseDown(e: any) {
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
          selectedElement: clickedElement,
          selectedElementIndex: elementIndex,
          elementMenuOpen: shouldOpen,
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
      // клик по пустому месту — закрыть меню
      const updateElementsOnCanvas = this.state.elementsOnCanvas.map((el: any)=>{ 
        if ('active' in el) el = this.deactivationOfTheElement(el);
        return el;
      });
      console.log(updateElementsOnCanvas);
      if (this.state.elementMenuOpen && this.state.elementsOnCanvas) {
        this.setState({ 
          elementMenuOpen: false,
          elementsOnCanvas: updateElementsOnCanvas
        }, () => this.handleResize());
        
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
    if (!this.state.isDragging) return;
    const updated = this.state.elementsOnCanvas.map((el: any) => {
      if (el.type === 'element') return { ...el, dragging: false };
      return el;
    });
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

      const points = this.computeRoute(from, to);
      ctx.save();
      ctx.beginPath();
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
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

    // 3) «Резиновая» линия при создании указателя
    if (this.state.createPointer) this.drawPointer();
  }

  getElementAtPosition() {
    const { elementsOnCanvas } = this.state;
    console.log(88);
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

  reducingPosition(x: number, y: number) { return { r_x: x - 5, r_y: y - 5 }; }
  addingPosition(x: number, y: number)   { return { a_x: x + 5, a_y: y + 5 }; }

  changeTypeElement(el: interfaces.ElementImageTemplate, index_change: number, key: string, active: boolean) {
    let {x, y} = el;
    if (index_change % 2) {
      x = active ? x - 5 : x + 5;
      y = active ? y - 5 : y + 5;
    } else {
      x = active ? x + 5 : x - 5;
      y = active ? y + 5 : y - 5;
    }
    el = this.state.elementImageTemplates[key];
    el.x = x; el.y = y;
    el.dragging = active;
    return el;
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
    let indexChange = 0;
    const selected: any = this.state.selectedElement;

    if ('active' in selected && 'id' in selected) {
      indexChange = selected.active ? (selected.id - 1) : (selected.id + 1);
    } else if ('id' in selected) {
      indexChange = selected.id + 1;
    }

    elementsOnCanvasCopy.forEach((el: any, el_i: number) => {
      if (el.type !== 'element') return;

      if (el_i === index) {
        for (let key in this.state.elementImageTemplates) {
          if (this.state.elementImageTemplates[key].id === indexChange) {
            if (indexChange % 2) this.displayingToolbar(el);
            else this.hiddenToolbar();

            const newEl = this.changeTypeElement(el, indexChange, key, true);
            newEl.uid = el.uid; // сохраняем uid при замене на шаблон
            elementsOnCanvasCopy[el_i] = newEl;

            // Создаём указатель от ранее выбранного элемента к этому
            if (this.state.createPointer && this.state.pointerStartUid != null &&
                this.state.pointerStartUid !== newEl.uid) {
              elementsOnCanvasCopy.push({
                type: 'pointer',
                uid: nextUid(),
                fromUid: this.state.pointerStartUid,
                toUid: newEl.uid,
              });
            }
            appStore.setindIcationCreationPointer(false);
          }
        }
      } else {
        if ('active' in el && el.active === true) {
          for (let key in this.state.elementImageTemplates) {
            if (this.state.elementImageTemplates[key].id === (el.id - 1)) {
              const reverted = this.changeTypeElement(el, indexChange, key, false);
              reverted.uid = el.uid;
              elementsOnCanvasCopy[el_i] = reverted;
            }
          }
        }
      }
    });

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

  handleRightClick = (element: any) => { this.setState({ selectedElement: element }); };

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
          x: sel.x + sel.width,
          y: sel.y + (sel.height / 2)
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
          x: sel.x + sel.width,
          y: sel.y + (sel.height / 2)
        }
      });
    }
  }

  drawPointer() {
    const canvas = this.canvasRef.current;
    if (!canvas) return;
    const ctx: any = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.beginPath();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.moveTo(this.state.startPointer.x, this.state.startPointer.y);
    if (!this.state.endDrawingPointerLine) {
      // «Резиновая» линия — тоже ортогональная: Г → В
      const midX = (this.state.startPointer.x + this.state.mouseX) / 2;
      ctx.lineTo(midX, this.state.startPointer.y);
      ctx.lineTo(midX, this.state.mouseY);
      ctx.lineTo(this.state.mouseX, this.state.mouseY);
    }
    ctx.stroke();
    ctx.restore();
  }

  // =================== lifecycle ===================

  async componentDidMount() {
    this.handleResize();
    window.addEventListener('resize', this.handleResize);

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
    window.removeEventListener('resize', this.updateCanvasSize);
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

  return (
    <div className="App">
      <PanelElements refPanelElementsRefProp={this.panelElementsRef} />

      <div
        ref={this.containerRef}
        style={{
          width: menuOpen ? `calc(100vw - ${MENU_WIDTH}px)` : '100vw',
          height: '100vh',
          display: 'block',
          transition: 'width 0.2s ease',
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
      </div>

      {menuOpen && (
        <PanelElementSettings
          element={this.state.selectedElement}
          onClose={this.handleMenuClose}
          onUpdate={this.handleElementUpdate}
        />
      )}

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