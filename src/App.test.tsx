import { render, screen } from '@testing-library/react';
import App from './App';

const mockProps = {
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
};

test('renders learn react link', () => {
  render(<App {...mockProps}/>);
  const linkElement = screen.getByText(/learn react/i);
  expect(linkElement).toBeInTheDocument();
});
