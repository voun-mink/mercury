import React, { Component } from 'react';

import CreateStartEvent from '../../../assets/create_start_event.svg';
import CreateGateway from '../../../assets/create_gateway.svg';
import CreateTask from '../../../assets/create_task.svg';

import './panel_element_types.sass';

export type PanelElementKind = 'start_event' | 'task' | 'gateway';

interface Props {
  elementType: PanelElementKind;
  onSelect: (type: PanelElementKind) => void;
}

const TYPE_ICONS: Record<PanelElementKind, string> = {
  start_event: CreateStartEvent,
  task: CreateTask,
  gateway: CreateGateway,
};

const TYPE_LABELS: Record<PanelElementKind, string> = {
  start_event: 'Стартовое событие',
  task: 'Задача',
  gateway: 'Шлюз',
};

class PanelElementTypes extends Component<Props> {

  private handleSelect = () => {
    const { elementType, onSelect } = this.props;
    onSelect(elementType);
  };

  render() {
    const { elementType } = this.props;
    const icon = TYPE_ICONS[elementType];
    if (!icon) return null;

    return (
      <div className="element_types_panel">
        <button
          type="button"
          className="button_adding_item"
          onClick={this.handleSelect}
          aria-label={TYPE_LABELS[elementType]}
          title={TYPE_LABELS[elementType]}
        >
          <img src={icon} alt={TYPE_LABELS[elementType]} />
        </button>
      </div>
    );
  }
}

export default PanelElementTypes;
