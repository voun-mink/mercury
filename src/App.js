import logo from './logo.svg';
import './App.sass';
import React from 'react';

import CreateStartEvent from './assets/create_start_event.svg';
import CreateEndEvent from './assets/create_end_event.svg';
import CreateGateway from './assets/create_gateway.svg';
import CreateTask from './assets/create_task.svg';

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
        img: "data:image/jpeg;base64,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"
      },
      startEventActive: {
        id: 1,
        active: true,
        width: 50,
        height: 50,
        x: 5,
        y: 5,
        img: "data:image/jpeg;base64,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"
      },
      task: {
        id: 2,
        active: false,
        width: 100,
        height: 80,
        x: 200,
        y: 10,
        img: "data:image/jpeg;base64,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"
      },
      taskActive: {
        id: 3,
        active: true,
        width: 110,
        height: 90,
        x: 195,
        y: 5,
        img: "data:image/jpeg;base64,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"
      },
      endEvent: {
        id: 4,
        active: false,
        width: 40,
        height: 40,
        x: 300,
        y: 30,
        img: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMTgiIHN0cm9rZT0iYmxhY2siIHN0cm9rZS13aWR0aD0iNCIvPgo8L3N2Zz4K"
      },
      endEventActive: {
        id: 5,
        active: true,
        width: 50,
        height: 50,
        x: 295,
        y: 25,
        img: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTAiIGhlaWdodD0iNTAiIHZpZXdCb3g9IjAgMCA1MCA1MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjUiIGN5PSIyNSIgcj0iMTgiIHN0cm9rZT0iYmxhY2siIHN0cm9rZS13aWR0aD0iNCIvPgo8Y2lyY2xlIGN4PSIyNSIgY3k9IjI1IiByPSIyNCIgc3Ryb2tlPSIjMEQ5MkZGIiBzdHJva2Utd2lkdGg9IjIiLz4KPC9zdmc+Cg=="
      },
      gateway: {
        id: 6,
        active: false,
        width: 40,
        height: 40,
        x: 400,
        y: 30,
        img: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3QgeD0iMS4wNjA2NiIgeT0iMTkuNzk5IiB3aWR0aD0iMjYuNSIgaGVpZ2h0PSIyNi41IiB0cmFuc2Zvcm09InJvdGF0ZSgtNDUgMS4wNjA2NiAxOS43OTkpIiBzdHJva2U9ImJsYWNrIiBzdHJva2Utd2lkdGg9IjEuNSIvPgo8L3N2Zz4K"
      },
      gatewayActive: {
        id: 7,
        active: true,
        width: 50,
        height: 50,
        x: 395,
        y: 25,
        img: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTAiIGhlaWdodD0iNTAiIHZpZXdCb3g9IjAgMCA1MCA1MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3QgeD0iNS4yNjA2NiIgeT0iMjQuNzA2MSIgd2lkdGg9IjI3LjUiIGhlaWdodD0iMjgiIHRyYW5zZm9ybT0icm90YXRlKC00NSA1LjI2MDY2IDI0LjcwNjEpIiBzdHJva2U9ImJsYWNrIiBzdHJva2Utd2lkdGg9IjEuNSIvPgo8cmVjdCB4PSIxLjA2MDY2IiB5PSIyNC43NDg3IiB3aWR0aD0iMzMuNSIgaGVpZ2h0PSIzNCIgdHJhbnNmb3JtPSJyb3RhdGUoLTQ1IDEuMDYwNjYgMjQuNzQ4NykiIHN0cm9rZT0iIzBEOTJGRiIgc3Ryb2tlLXdpZHRoPSIxLjUiLz4KPC9zdmc+Cg=="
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
      selectedElement: null
    }

    this.handleMouseMove  = this.handleMouseMove.bind(this);
    this.handleMouseDown  = this.handleMouseDown.bind(this);
    this.handleMouseUp    = this.handleMouseUp.bind(this);
    this.handleMouseLeave = this.handleMouseLeave.bind(this);

    this.addStartEvent = this.addStartEvent.bind(this);
    this.addEndEvent = this.addEndEvent.bind(this);
    this.addTask = this.addTask.bind(this);
    this.addGateway = this.addGateway.bind(this);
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

  handleMouseMove(event) {
    const canvas = this.canvasRef.current;
    const rect = canvas.getBoundingClientRect();

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    const x = (event.clientX - rect.left) * scaleX / this.state.devicePixelRatio;
    const y = (event.clientY - rect.top) * scaleY / this.state.devicePixelRatio;
    
    this.setState({
      mouseX: x,
      mouseY: y
    });

    const element = this.getElementAtPosition(x, y);
  }

  handleMouseDown(event) {
    const canvas = this.canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const clickedElement = this.getElementAtPosition(x, y)[0];
    const indexClickedElement = this.state.elementsOnCanvas.indexOf(clickedElement);
    
    if (typeof clickedElement != 'undefined') {
      this.setState({ selectedElement: clickedElement }, () => {
        switch (event.button) {
        case 0:
          this.handleLeftClick(indexClickedElement, x, y);
          break;
        case 2:
          this.handleRightClick(indexClickedElement, x, y);
          break;
        default:
          break;
      }
      });
    }
  }

  handleMouseUp() {
    this.setState({ isMouseDown: false });
  }

  handleMouseLeave() {
    this.setState({ isMouseDown: false });
  }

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

  getElementAtPosition = (x, y) => {
    return this.state.elementsOnCanvas.filter(element => 
      x >= element.x && 
      x <= element.x + element.width && 
      y >= element.y && 
      y <= element.y + element.height
    );
  };

  handleLeftClick = (index) => {
    let index_change = this.state.selectedElement.active ? (this.state.selectedElement.id-1) : (this.state.selectedElement.id+1);
    for (let key in this.elementImageTemplates) {
      if (this.elementImageTemplates[key].id == index_change) {
        let elementsOnCanvasCopy = this.state.elementsOnCanvas;
        elementsOnCanvasCopy[index] = this.elementImageTemplates[key];

        this.setState({ elementsOnCanvas: elementsOnCanvasCopy });
      }
    }
  };

  handleRightClick = (element) => {
    this.setState({ selectedElement: element });
  };

  componentDidMount() {
    this.handleResize();
    window.addEventListener('resize', this.handleResize);

    let canvas = this.canvasRef.current;
    let ctx    = canvas.getContext('2d');

    canvas.addEventListener('mousemove',  this.handleMouseMove);
    canvas.addEventListener('mousedown',  this.handleMouseDown);
    canvas.addEventListener('mouseup',    this.handleMouseUp);
    canvas.addEventListener('mouseleave', this.handleMouseLeave);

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

  render() {
    console.log(this.state.elementsOnCanvas);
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
        >
        </canvas>
        </div>
      </div>
    );
  }
}

export default App;
