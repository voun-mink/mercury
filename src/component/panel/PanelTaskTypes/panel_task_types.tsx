import React, { Component } from 'react';
import { FunctionalType } from '../../../interfaces';
import './panel_task_types.sass';

export const FUNCTIONAL_TYPE_OPTIONS: {
  type: FunctionalType;
  label: string;
}[] = [
  { type: 'api_request', label: 'Запрос к API' },
  { type: 'db_request', label: 'Запрос к БД' },
  { type: 'functional_handler', label: 'Функциональный обработчик' },
];

interface Props {
  element: any;
  onSelect: (type: FunctionalType) => void;
}

class PanelTaskTypes extends Component<Props> {

  render() {
    const { element, onSelect } = this.props;
    if (!element) return null;

    const style: React.CSSProperties = {
      left: element.x + element.width + 12,
      top: element.y,
    };

    return (
      <div className="task_types_panel" style={style}>
        {FUNCTIONAL_TYPE_OPTIONS.map((option) => {
          let className = 'task_types_panel__item';
          if (element.functionalType === option.type) {
            className += ' task_types_panel__item--selected';
          }
          return (
            <button
              type="button"
              key={option.type}
              className={className}
              onClick={() => onSelect(option.type)}
            >{option.label}</button>
          );
        })}
      </div>
    );
  }
}

export default PanelTaskTypes;
