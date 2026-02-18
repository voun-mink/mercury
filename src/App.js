import logo from './logo.svg';
import './App.sass';
import React from 'react';

import CreateStartEvent from './assets/create_start_event.svg';
import CreateEndEvent from './assets/create_end_event.svg';
import CreateGateway from './assets/create_gateway.svg';
import CreateTask from './assets/create_task.svg';

import * as images from './images';

class App extends React.Component {

  constructor(props) {
    super(props);

    this.elementImageTemplates = {
      startEvent: {
        id: 0,
        active: false,
        width: 40,
        height: 40,
        x: 10,
        y: 10,
        img: images.END_EVENT,
        dragging: false
      },
      startEventActive: {
        id: 1,
        active: true,
        width: 50,
        height: 50,
        x: 5,
        y: 5,
        img: images.END_EVENT_ACTIVE,
        dragging: false
      },
      task: {
        id: 2,
        active: false,
        width: 100,
        height: 80,
        x: 200,
        y: 10,
        img: images.TASK,
        dragging: false
      },
      taskActive: {
        id: 3,
        active: true,
        width: 110,
        height: 90,
        x: 195,
        y: 5,
        img: images.TASK_ACTIVE,
        dragging: false
      },
      endEvent: {
        id: 4,
        active: false,
        width: 40,
        height: 40,
        x: 300,
        y: 30,
        img: images.END_EVENT,
        dragging: false
      },
      endEventActive: {
        id: 5,
        active: true,
        width: 50,
        height: 50,
        x: 295,
        y: 25,
        img: images.END_EVENT_ACTIVE,
        dragging: false
      },
      gateway: {
        id: 6,
        active: false,
        width: 40,
        height: 40,
        x: 400,
        y: 30,
        img: images.GATEWAY,
        dragging: false
      },
      gatewayActive: {
        id: 7,
        active: true,
        width: 50,
        height: 50,
        x: 395,
        y: 25,
        img: images.GATEWAY_ACTIVE,
        dragging: false
      }
    };

    this.canvasRef    = React.createRef();
    this.containerRef = React.createRef();
    this.panelElementsRef = React.createRef();
    this.imagesLoaded = false;

    this.state = {
      elementsOnCanvas: [],
      mouseX: 0,
      mouseY: 0,
      isMouseDown: false,
      devicePixelRatio: 1,
      selectedElement: null,
      isDragging: false,
      dragOffset: { x: 0, y: 0 }
    }

    this.handleMouseMove  = this.handleMouseMove.bind(this);
    this.handleMouseDown  = this.handleMouseDown.bind(this);
    this.handleMouseUp    = this.handleMouseUp.bind(this);
    this.handleMouseLeave = this.handleMouseLeave.bind(this);

    this.addStartEvent = this.addStartEvent.bind(this);
    this.addEndEvent = this.addEndEvent.bind(this);
    this.addTask = this.addTask.bind(this);
    this.addGateway = this.addGateway.bind(this);

    // this.selectingElement = this.selectingElement.bind(this);
    // this.processingTransferElement = this.processingTransferElement.bind(this);
  }

  preloadImages() {
    const promises = [];
    
    for (let key in this.elementImageTemplates) {
      const promise = new Promise((resolve) => {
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

  addElementsToStorage(objElem) { this.state.elementsOnCanvas.push(objElem) }

  handleMouseMove(e) {
    this.updateMousePosition(e);
    // console.log(3);
    // console.log(this.state.elementsOnCanvas);

    const canvas = this.canvasRef.current;
    
    // Находим dragging элемент
    const draggingIndex = this.state.elementsOnCanvas.findIndex(el => el.dragging);

    if (draggingIndex !== -1) {
      const updatedElements = [...this.state.elementsOnCanvas];
      const dragOffset = this.state.dragOffset;
      
      // Ограничиваем перемещение границами canvas
      const maxX = canvas.width - updatedElements[draggingIndex].width;
      const maxY = canvas.height - updatedElements[draggingIndex].height;
      const newX = Math.max(0, Math.min(this.state.mouseX - dragOffset.x, maxX));
      const newY = Math.max(0, Math.min(this.state.mouseY - dragOffset.y, maxY));

      console.log(newX);
      console.log(this.state.elementsOnCanvas);
      updatedElements[draggingIndex] = {
        ...updatedElements[draggingIndex],
        x: newX,
        y: newY
      };
      
      this.setState({ elementsOnCanvas: updatedElements });
    }
  }

  // handleMouseMove(e) {
  //   const canvas = this.canvasRef.current;
  //   const rect = canvas.getBoundingClientRect();

  //   const scaleX = canvas.width / rect.width;
  //   const scaleY = canvas.height / rect.height;
    
  //   const x = (e.clientX - rect.left) * scaleX / this.state.devicePixelRatio;
  //   const y = (e.clientY - rect.top) * scaleY / this.state.devicePixelRatio;
    
  //   this.setState({
  //     mouseX: x,
  //     mouseY: y
  //   });

  //   const element = this.getElementAtPosition(x, y);
  // }

  handleMouseDown(e) {
    // console.log(1);

    const elementIndex = this.getElementAtPosition();

    const clickedElement = this.state.elementsOnCanvas[elementIndex];

    if (typeof clickedElement != 'undefined') {
      this.setState({ selectedElement: clickedElement }, () => {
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
      
      this.setState({
        isDragging: true,
        dragOffset: {
          x: this.state.mouseX - element.x,
          y: this.state.mouseY - element.y
        }
      });

      // console.log(this.state.mouseX );
      console.log(this.state.elementsOnCanvas);

      this.setState({
        elementsOnCanvas: this.state.elementsOnCanvas.map((el, index) => { 
          if (index == elementIndex) {
            el.dragging = true;
          }
          return el;
        })
      });
    }
    
  }

  // handleMouseDown(e) {
  //   const canvas = this.canvasRef.current;
  //   const rect = canvas.getBoundingClientRect();
  //   const scaleX = canvas.width / rect.width;
  //   const scaleY = canvas.height / rect.height;

  //   const x = (e.clientX - rect.left) * scaleX;
  //   const y = (e.clientY - rect.top) * scaleY;

    // const clickedElement = this.getElementAtPosition(x, y)[0];
    // const indexClickedElement = this.state.elementsOnCanvas.indexOf(clickedElement);
    
    // if (typeof clickedElement != 'undefined') {
    //   this.setState({ selectedElement: clickedElement }, () => {
    //     switch (e.button) {
    //     case 0:
    //       this.handleLeftClick(indexClickedElement, x, y);
    //       break;
    //     case 2:
    //       this.handleRightClick(indexClickedElement, x, y);
    //       break;
    //     default:
    //       break;
    //   }
    //   });
    // }
  // }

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
        elementsOnCanvas: updatedElements,
        selectedElement: null
      });
    }
  }

  // handleMouseUp() {
  //   this.setState({ isMouseDown: false });
  // }

  handleMouseLeave() {
    this.handleMouseUp();
  }

  // handleMouseLeave() {
  //   this.setState({ isMouseDown: false });
  // }

  updateCanvasSize = () => {
    const canvas = this.canvasRef.current;
    if (!canvas) return;

    const container = this.containerRef.current;
    const width = container ? container.clientWidth : window.innerWidth;
    const height = this.props.height || window.innerHeight;

    const devicePixelRatio = window.devicePixelRatio || 1;

    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';

    canvas.width = width * devicePixelRatio;
    canvas.height = height * devicePixelRatio;

    const ctx = canvas.getContext('2d');
    ctx.scale(devicePixelRatio, devicePixelRatio);

    this.setState({ devicePixelRatio }, () => {
      this.draw();
    });
  }

  updatingElementPanel = () => {
    const container = this.containerRef.current;
    const panelElements = this.panelElementsRef.current;

    panelElements.style.height = container.clientHeight + 'px';
  }

  draw = () => {
    const canvas = this.canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    const displayWidth = parseInt(canvas.style.width);
    const displayHeight = parseInt(canvas.style.height);
    ctx.clearRect(0, 0, displayWidth, displayHeight);

    if (this.imagesLoaded) {
      this.state.elementsOnCanvas.forEach(e => {
        if (e.imageObject) {
          ctx.save();
          
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          
          ctx.drawImage(e.imageObject, e.x, e.y, e.width, e.height);
          
          ctx.restore();
        }
      });
    }
  }

  // Проверка попадания курсора в элемент
  getElementAtPosition() {
    const { elementsOnCanvas } = this.state;
    return elementsOnCanvas.findIndex(element => 
      this.state.mouseX >= element.x && 
      this.state.mouseX <= element.x + element.width &&
      this.state.mouseY >= element.y && 
      this.state.mouseY <= element.y + element.height
    );
  }

  // getElementAtPosition = (x, y) => {
  //   return this.state.elementsOnCanvas.filter(element => 
  //     x >= element.x && 
  //     x <= element.x + element.width && 
  //     y >= element.y && 
  //     y <= element.y + element.height
  //   );
  // };

  handleLeftClick = (index) => {
    const indexElement = this.state.selectedElement;
    // console.log(indexElement);
    let index_change = this.state.selectedElement.active ? (this.state.selectedElement.id-1) : (this.state.selectedElement.id+1);

    for (let key in this.elementImageTemplates) {
      if (this.elementImageTemplates[key].id == index_change) {
        let elementsOnCanvasCopy = this.state.elementsOnCanvas;
        elementsOnCanvasCopy[index] = this.elementImageTemplates[key];
        elementsOnCanvasCopy[index].x = this.state.selectedElement.x;
        elementsOnCanvasCopy[index].y = this.state.selectedElement.y;

        this.setState({ elementsOnCanvas: elementsOnCanvasCopy });
      }
    }
  };

  // handleLeftClick = (index) => {
  //   let index_change = this.state.selectedElement.active ? (this.state.selectedElement.id-1) : (this.state.selectedElement.id+1);
  //   for (let key in this.elementImageTemplates) {
  //     if (this.elementImageTemplates[key].id == index_change) {
  //       let elementsOnCanvasCopy = this.state.elementsOnCanvas;
  //       elementsOnCanvasCopy[index] = this.elementImageTemplates[key];

  //       this.setState({ elementsOnCanvas: elementsOnCanvasCopy });
  //     }
  //   }
  // };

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

  componentDidUpdate(prevProps, prevState) {
    this.draw();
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
    this.addElementsToStorage(this.elementImageTemplates.task);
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

  render() {
    return (
      <div className="App">
        <div
          id="app__panel_elements"
          ref={this.panelElementsRef}
        >
          <div class="block_first_elements">
            <button class="button_adding_item" onClick={this.addStartEvent}>
              <img src={CreateStartEvent}/>
            </button>
            <button class="button_adding_item" onClick={this.addEndEvent}>
              <img src={CreateEndEvent}/>
            </button>
          </div>
          <div>
            <button class="button_adding_item" onClick={this.addGateway}>
              <img src={CreateGateway}/>
            </button>
            <button class="button_adding_item" onClick={this.addTask}>
              <img src={CreateTask}/>
            </button>
          </div>
        </div>
        <div 
          ref={this.containerRef}
          style={{
            width: '80vw',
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
        </div>
      </div>
    );
  }
}

export default App;
