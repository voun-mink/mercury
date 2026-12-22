import React, { Component } from 'react';

import CreateStartEvent from '../../../assets/create_start_event.svg';
import CreateGateway from '../../../assets/create_gateway.svg';
import CreateTask from '../../../assets/create_task.svg';

import './panel_element_types.sass';

export type PanelElementKind = 'start_event' | 'task' | 'gateway';

export interface PanelTypeButton {
  icon: string;
  label: string;
  onClick?: () => void;
}

interface Props {
  elementType?: PanelElementKind;
  onSelect?: (type: PanelElementKind) => void;
  items?: PanelTypeButton[];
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
    if (elementType && onSelect) onSelect(elementType);
  };

  render() {
    const { elementType, items } = this.props;

    let buttons: PanelTypeButton[] = items ?? [];
    if (!items && elementType) {
      const icon = TYPE_ICONS[elementType];
      if (icon) {
        buttons = [{
          icon,
          label: TYPE_LABELS[elementType],
          onClick: this.handleSelect,
        }];
      }
    }

    if (!buttons.length) return null;

    return (
      <div className="element_types_panel">
        {buttons.map((button, index) => (
          <button
            type="button"
            key={index}
            className="button_adding_item"
            onClick={button.onClick}
            aria-label={button.label}
            title={button.label}
          >
            <img src={button.icon} alt={button.label} />
          </button>
        ))}
      </div>
    );
  }
}

export default PanelElementTypes;
