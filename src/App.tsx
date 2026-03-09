import logo from './logo.svg';
import './App.sass';
import React, {Component, createRef} from 'react';
import axios from 'axios';

import CreateStartEvent from './assets/create_start_event.svg';
import CreateEndEvent from './assets/create_end_event.svg';
import CreateGateway from './assets/create_gateway.svg';
import CreateTask from './assets/create_task.svg';

import BasketIcon from './assets/basket_icon.svg';
import IndicatorIcon from './assets/indicator_icon.svg';

import SendIcon from './assets/send.svg';

import * as images from './images';
import { compileString } from 'sass';

interface Coordinates {
  x: number,
  y: number 
}

interface Pointer {
  type: string,
  indexInitiaElement: number,
  coordinatesOrigin: Coordinates,
  coordinatesEnd: Coordinates,
  indexFinalElement: number
}

interface ElementImageTemplate {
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
  imageObject: any
}

interface AppState {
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
  endDrawingPointerLine: boolean
}

interface ElementImageTemplates {
  [key: string]: {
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
    imageObject: any
  }
}

interface PointerTemplate {
  type: string,
  indexInitiaElement: number,
  coordinatesOrigin: Coordinates,
  coordinatesEnd: Coordinates,
  indexFinalElement: number
}

interface AppProps {
  elementsOnCanvas: ElementImageTemplate[],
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

class App extends Component<{}, AppState> {

  private elementImageTemplates: ElementImageTemplates;
  private pointerTemplate: PointerTemplate;
  private canvasRef = React.createRef<HTMLCanvasElement>();
  private containerRef = React.createRef<HTMLDivElement>();
  private panelElementsRef = React.createRef<HTMLDivElement>();
  private toolFieldRef = React.createRef<HTMLDivElement>();
  private imagesLoaded: boolean;

  constructor(props: AppProps) {
    super(props);

    this.elementImageTemplates = {
      startEvent: {
        type: 'element',
        name: 'start_event',
        id: 0,
        active: false,
        width: 40,
        height: 40,
        x: 200,
        y: 200,
        img: images.START_EVENT,
        dragging: false,
        imageObject: null
      },
      startEventActive: {
        type: 'element',
        name: 'start_event_active',
        id: 1,
        active: true,
        width: 50,
        height: 50,
        x: 5,
        y: 5,
        img: images.START_EVENT_ACTIVE,
        dragging: false,
        imageObject: null
      },
      task: {
        type: 'element',
        name: 'task',
        id: 2,
        active: false,
        width: 100,
        height: 80,
        x: 200,
        y: 10,
        img: images.TASK,
        dragging: false,
        imageObject: null
      },
      taskActive: {
        type: 'element',
        name: 'task_active',
        id: 3,
        active: true,
        width: 110,
        height: 90,
        x: 195,
        y: 5,
        img: images.TASK_ACTIVE,
        dragging: false,
        imageObject: null
      },
      endEvent: {
        type: 'element',
        name: 'end_event',
        id: 4,
        active: false,
        width: 40,
        height: 40,
        x: 300,
        y: 30,
        img: images.END_EVENT,
        dragging: false,
        imageObject: null
      },
      endEventActive: {
        type: 'element',
        name: 'end_event_active',
        id: 5,
        active: true,
        width: 50,
        height: 50,
        x: 295,
        y: 25,
        img: images.END_EVENT_ACTIVE,
        dragging: false,
        imageObject: null
      },
      gateway: {
        type: 'element',
        name: 'gateway',
        id: 6,
        active: false,
        width: 40,
        height: 40,
        x: 400,
        y: 30,
        img: images.GATEWAY,
        dragging: false,
        imageObject: null
      },
      gatewayActive: {
        type: 'element',
        name: 'gateway_active',
        id: 7,
        active: true,
        width: 50,
        height: 50,
        x: 395,
        y: 25,
        img: images.GATEWAY_ACTIVE,
        dragging: false,
        imageObject: null
      }
    };

    this.pointerTemplate = {
      type: 'pointer',
      indexInitiaElement: 0,
      coordinatesOrigin: { x: 0, y: 0 },
      coordinatesEnd: { x: 0, y: 0 },
      indexFinalElement: 0
    };

    this.imagesLoaded = false;

    this.state = {
      elementsOnCanvas: [],
      mouseX: 0,
      mouseY: 0,
      isMouseDown: false,
      devicePixelRatio: 1,
      selectedElement: {
        type: 'element',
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
      endDrawingPointerLine: false
    }

    this.handleMouseMove  = this.handleMouseMove.bind(this);
    this.handleMouseDown  = this.handleMouseDown.bind(this);
    this.handleMouseUp    = this.handleMouseUp.bind(this);
    this.handleMouseLeave = this.handleMouseLeave.bind(this);

    this.addStartEvent = this.addStartEvent.bind(this);
    this.addEndEvent = this.addEndEvent.bind(this);
    this.addTask = this.addTask.bind(this);
    this.addGateway = this.addGateway.bind(this);
  
    this.indicationСreationPointer = this.indicationСreationPointer.bind(this);
    this.deleteElement = this.deleteElement.bind(this);
    this.drawPointer = this.drawPointer.bind(this);
  }

  preloadImages(): Promise<void> {
    const promises: Promise<void>[] = [];
    
    for (let key in this.elementImageTemplates) {

      const promise = new Promise<void>((resolve) => {
        const img = new Image();
        img.src = this.elementImageTemplates[key].img;
        
        img.onload = () => {
          this.elementImageTemplates[key].imageObject = img;
          resolve();
        };
        
        img.onerror = () => {
          console.error(`Ошибка загрузки: ${key}`);
          resolve();
        };
      });
      
      promises.push(promise);

    }
    
    return Promise.all(promises).then(() => {
      this.imagesLoaded = true;
    });
  }

  addElementsToStorage(objElem: ElementImageTemplate) { this.state.elementsOnCanvas.push(objElem) }

  handleMouseMove(e: any) {
    this.updateMousePosition(e);

    const canvas: any = this.canvasRef.current;
    
    // Находим dragging элемент
    const draggingIndex: number = this.state.elementsOnCanvas.findIndex((el: ElementImageTemplate | Pointer): boolean => {
      if ('dragging' in el) {
        return el.dragging;
      }
      return false;
    });
    // console.log(draggingIndex);

    if (draggingIndex !== -1) {
      this.hiddenToolbar();
      const updatedElements: (PointerTemplate | ElementImageTemplate)[] = [...this.state.elementsOnCanvas];
      const dragOffset: Coordinates = this.state.dragOffset;

      const element = updatedElements[draggingIndex];
      
      // Ограничиваем перемещение границами canvas
      if (element && 'width' in element) {
        const maxX = canvas.width - element.width;
        const maxY = canvas.height - element.height;
        const newX = Math.max(0, Math.min(this.state.mouseX - dragOffset.x, maxX));
        const newY = Math.max(0, Math.min(this.state.mouseY - dragOffset.y, maxY));

        updatedElements[draggingIndex] = {
          ...updatedElements[draggingIndex],
          x: newX,
          y: newY
        };
        
        this.setState({ elementsOnCanvas: updatedElements });
      }
    }
  }

  handleMouseDown(e: any) {

    const elementIndex = this.getElementAtPosition();

    const clickedElement = this.state.elementsOnCanvas[elementIndex];
    
    if (typeof clickedElement != 'undefined') {
      this.setState(
        { 
          selectedElement: clickedElement,
          selectedElementIndex: elementIndex
        }, 
        () => {
        switch (e.button) {
        case 0:
          this.handleLeftClick(elementIndex);
          break;
        case 2:
          this.handleRightClick(elementIndex);
          break;
        default:
          break;
      }
      });
    }

    if (elementIndex !== -1) {
      const element = this.state.elementsOnCanvas[elementIndex];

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
        elementsOnCanvas: this.state.elementsOnCanvas.map((el, index) => { 
          if ('dragging' in el && index == elementIndex) {
            el.dragging = true;
          }
          return el;
        })
      });
    }
    
  }

  handleMouseUp() {
    // console.log(2);
    if (this.state.isDragging) {
      // Снимаем флаг dragging со всех элементов
      const updatedElements = this.state.elementsOnCanvas.map(el => ({ 
        ...el, 
        dragging: false 
      }));
      
      this.setState({
        isDragging: false,
        elementsOnCanvas: updatedElements
      });
    }
  }

  handleMouseLeave() {
    this.handleMouseUp();
  }

  updateCanvasSize = () => {
    const canvas = this.canvasRef.current;
    if (!canvas) return;

    const container = this.containerRef.current;
    const width = container ? container.clientWidth : window.innerWidth;
    // const height = this.props.height || window.innerHeight;
    const height = window.innerHeight;

    const devicePixelRatio = window.devicePixelRatio || 1;

    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';

    canvas.width = width * devicePixelRatio;
    canvas.height = height * devicePixelRatio;

    const ctx: any = canvas.getContext('2d');
    ctx.scale(devicePixelRatio, devicePixelRatio);

    this.setState({ devicePixelRatio }, () => {
      this.draw();
    });
  }

  updatingElementPanel = () => {
    const container: any = this.containerRef.current;
    const panelElements: any = this.panelElementsRef.current;

    panelElements.style.height = container.clientHeight + 'px';
  }

  draw = () => {
    const canvas: any = this.canvasRef.current;
    const ctx: any = canvas.getContext('2d');

    if (!ctx) return;

    const displayWidth = parseInt(canvas.style.width);
    const displayHeight = parseInt(canvas.style.height);
    ctx.clearRect(0, 0, displayWidth, displayHeight);

    if (this.imagesLoaded) {
      this.state.elementsOnCanvas.forEach((e, e_i) => {
        if ('imageObject' in e && e.imageObject) {
          ctx.save();
          
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          
          ctx.drawImage(e.imageObject, e.x, e.y, e.width, e.height);
        }
        if ('coordinatesOrigin' in e && e.type == 'pointer') {
          ctx.beginPath();
          ctx.strokeStyle = '#000000'; // или любой другой цвет
          ctx.lineWidth = 2; // толщина линии
          ctx.moveTo(e.coordinatesOrigin.x, e.coordinatesOrigin.y );
          ctx.lineTo(e.coordinatesEnd.x, e.coordinatesEnd.y);
          ctx.stroke();
        }
        if (e_i == (this.state.elementsOnCanvas.length - 1)) {
          ctx.restore();
        }
      });
    }
  }

  // Проверка попадания курсора в элемент
  getElementAtPosition() {
    const { elementsOnCanvas } = this.state;
    return elementsOnCanvas.findIndex(element => {
      if ('x' in element) {
        return this.state.mouseX >= element.x && 
        this.state.mouseX <= element.x + element.width &&
        this.state.mouseY >= element.y && 
        this.state.mouseY <= element.y + element.height
      }
      return false;
    });
  }

  reducingPosition(x: number, y: number) {
    x = x - 5;
    y = y - 5;

    return {r_x : x, r_y : y};
  }

  addingPosition(x: number, y: number) {
    x = x + 5;
    y = y + 5;

    return {a_x : x, a_y : y};
  }

  changeTypeElement(el: ElementImageTemplate, index_change: number, key: string, active: boolean) {

    let {x, y} = el;

    if (index_change % 2) {
      x = active ? x - 5 : x + 5;
      y = active ? y - 5 : y + 5;
    } else {
      x = active ? x + 5 : x - 5;
      y = active ? y + 5 : y - 5;
    }

    el = this.elementImageTemplates[key];
    el.x = x;
    el.y = y;
    el.dragging = active ? true : false;

    return el;
  }


  handleLeftClick = (index: number) => {
    let elementsOnCanvasCopy = this.state.elementsOnCanvas;
    let indexChange = this.state.selectedElement.active ? (this.state.selectedElement.id-1) : (this.state.selectedElement.id+1);

    elementsOnCanvasCopy.forEach((el, el_i) => {

      if (el.type == 'element') {

        if (el_i == index) {
          for (let key in this.elementImageTemplates) {
            if (this.elementImageTemplates[key].id == indexChange) {
              if (indexChange % 2) {
                this.displayingToolbar(el);
              } else {
                this.hiddenToolbar();
              }
              el = this.changeTypeElement(el, indexChange, key, true);
              elementsOnCanvasCopy[el_i] = el;
                if (this.state.createPointer) {
                  elementsOnCanvasCopy.splice(el_i, 0, {
                    type: 'pointer',
                    indexInitiaElement: el_i - 1,
                    coordinatesOrigin: { x: this.state.startPointer.x, y: this.state.startPointer.y },
                    coordinatesEnd: { 
                      x: (el.x + el.width),
                      y: (el.y + (el.height / 2)) 
                    },
                    indexFinalElement: 0
                  });
              }
            }
          }
        } else {
          if (el.active == true) {
            // console.log(el_i);
            for (let key in this.elementImageTemplates) {
              if (this.elementImageTemplates[key].id == (el.id - 1)) {
                 elementsOnCanvasCopy[el_i] = this.changeTypeElement(el, indexChange, key, false);
              }
            }
          } else {
             elementsOnCanvasCopy[el_i] = el;
          }

        }

      }

    });

    this.setState({ elementsOnCanvas: elementsOnCanvasCopy });

  };

  handleRightClick = (element) => {
    this.setState({ selectedElement: element });
  };

  componentDidMount() {
    this.handleResize();
    window.addEventListener('resize', this.handleResize);

    this.preloadImages().then(() => {
      this.addElementsToStorage(this.elementImageTemplates.startEvent);
      this.draw();
    });
  }

  componentWillUnmount() {
    window.removeEventListener('resize', this.updateCanvasSize);

    const canvas = this.canvasRef.current;
    
    canvas.removeEventListener('mousemove',  this.handleMouseMove);
    canvas.removeEventListener('mousedown',  this.handleMouseDown);
    canvas.removeEventListener('mouseup',    this.handleMouseUp);
    canvas.removeEventListener('mouseleave', this.handleMouseLeave);
  }

  componentDidUpdate() {
    this.draw();
    if (this.state.createPointer) {
      this.drawPointer();
    }
  }

  handleResize = () => {
    this.updateCanvasSize();
    this.updatingElementPanel();
  }

  addStartEvent () {
    this.addElementsToStorage(this.elementImageTemplates.startEvent);
    this.draw();
  }

  addEndEvent () {
    this.addElementsToStorage(this.elementImageTemplates.endEvent);
    this.draw();
  }

  addTask () {
    let lastElementInStorage = this.state.elementsOnCanvas.slice(0)[this.state.elementsOnCanvas.length - 1];
    let insertElement = {...this.elementImageTemplates.task};
    if (lastElementInStorage.name == 'start_event') {
      insertElement.x = (lastElementInStorage.x + lastElementInStorage.width) + 20;
      insertElement.y = (lastElementInStorage.y - (insertElement.height - lastElementInStorage.height) / 2);
    } else {
      insertElement.x = (lastElementInStorage.x + lastElementInStorage.width) + 20;
      insertElement.y = lastElementInStorage.y;
    }
    this.addElementsToStorage(insertElement);
    this.draw();
  }

  addGateway () {
    this.addElementsToStorage(this.elementImageTemplates.gateway);
    this.draw();
  }

  updateMousePosition (e) {

    const canvas = this.canvasRef.current;
    const rect = canvas.getBoundingClientRect();

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    const x = (e.clientX - rect.left) * scaleX / this.state.devicePixelRatio;
    const y = (e.clientY - rect.top) * scaleY / this.state.devicePixelRatio;

    this.setState({
      mouseX: x,
      mouseY: y,
    });

  }

  displayingToolbar(el) {

    let toolField = this.toolFieldRef.current;
    toolField.style.display = 'block';
    toolField.style.top = `${el.y - 5}px`;
    toolField.style.left = `${el.x + el.width + 20}px`;
    
  }

  hiddenToolbar() {

    let toolField = this.toolFieldRef.current;
    toolField.style.display = 'none';

  }

  indicationСreationPointer() {
    this.calcStartPositionPointer();
    this.setState({ endDrawingPointerLine: false, createPointer: true})
  }

  deleteElement() {
    let elementsOnCanvasCopy = this.state.elementsOnCanvas;
    elementsOnCanvasCopy.splice(this.state.selectedElementIndex, 1);

    this.setState({
      elementsOnCanvas: elementsOnCanvasCopy
    });
    this.hiddenToolbar();
  }

  calcStartPositionPointer() {
    this.setState({
      startPointer: {
        x: (this.state.selectedElement.x + this.state.selectedElement.width),
        y: (this.state.selectedElement.y + (this.state.selectedElement.height / 2))
      }
    });
  }

  drawPointer() {
    let canvas = this.canvasRef.current;
    let ctx = canvas.getContext('2d');

    ctx.beginPath();
    ctx.strokeStyle = '#000000'; // или любой другой цвет
    ctx.lineWidth = 2; // толщина линии
    ctx.moveTo(this.state.startPointer.x, this.state.startPointer.y );
    if (!this.state.endDrawingPointerLine) {
      ctx.lineTo(this.state.mouseX, this.state.mouseY);
    }
    ctx.stroke();
  }

  async postRequestExpandSchema() {

    await axios.post('http://localhost:7600/welcome')
      .then((res) => {
        console.log(res.data);
      })

  }

  openXmlEditor() {
    
  }

  render() {
    return (
      <div className="App">
        <div
          id="app__panel_elements"
          ref={this.panelElementsRef}
        >
          <div className="block_first_elements">
            <button className="button_adding_item" onClick={this.addStartEvent}>
              <img src={CreateStartEvent}/>
            </button>
            <button className="button_adding_item" onClick={this.addEndEvent}>
              <img src={CreateEndEvent}/>
            </button>
          </div>
          <div>
            <button className="button_adding_item" onClick={this.addGateway}>
              <img src={CreateGateway}/>
            </button>
            <button className="button_adding_item" onClick={this.addTask}>
              <img src={CreateTask}/>
            </button>
          </div>
        </div>
        <div 
          ref={this.containerRef}
          style={{
            width: '100vw',
            height: '100vh',
            display: 'block'
          }}
        >
          <canvas
            style={{display:"block"}}
            ref={ this.canvasRef }
            onMouseDown={this.handleMouseDown}
            onMouseMove={this.handleMouseMove}
            onMouseUp={this.handleMouseUp}
            onMouseLeave={this.handleMouseLeave}
          >
          </canvas>
          <div
            ref={this.toolFieldRef}
            className='tool_filed'
          >
            <div
              ref={this.addPointerRef}
            >
              <button className='button_add_pointer' onClick={this.indicationСreationPointer}>
                <img src={IndicatorIcon} />
              </button>
            </div>
            <div
              ref={this.delElementRef}
            >
              <button className='button_delete_element' onClick={this.deleteElement}>
                <img src={BasketIcon} />
              </button>
            </div>
          </div>
        </div>
        <div
          className='button_send'
        >
          <button onClick={this.postRequestExpandSchema}>
            <img src={SendIcon}/>
          </button>
        </div>
        <div
          className='button_xml'
        >
          <button  >
            <h3>XML</h3>
          </button>
        </div>
      </div>
    );
  }
}

export default App;
