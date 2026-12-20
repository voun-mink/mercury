import React, { Component } from "react";
import { Subscription } from 'rxjs';
import { appStore } from '../../../store/appStore';

import CreateStartEvent from '../../../assets/create_start_event.svg';
import CreateEndEvent from '../../../assets/create_end_event.svg';
import CreateGateway from '../../../assets/create_gateway.svg';
import CreateTask from '../../../assets/create_task.svg';

import PanelElementTypes, { PanelElementKind } from '../PanelElementTypes/panel_element_types';

interface ManagerState {
  createStartEvent: boolean;
  createEndEvent: boolean;
  createGateway: boolean;
  createTask: boolean;
  openTypesFor: PanelElementKind | null;
}

interface PanelElementsProps {
    refPanelElementsRefProp: React.RefObject<HTMLDivElement | null>;
}

class PanelElements extends Component<PanelElementsProps, ManagerState> {

    private subscriptions: Subscription[] = [];

    constructor(props: PanelElementsProps) {
        super(props);
        this.state = {
            createStartEvent: false,
            createEndEvent: false,
            createGateway: false,
            createTask: false,
            openTypesFor: null,
        };

        this.handleElementClick = this.handleElementClick.bind(this);
        this.handleTypeSelect = this.handleTypeSelect.bind(this);
    }

    componentDidMount() {
        // Подписка на все состояния создания
        const creationSub = appStore.creationStates$.subscribe({
        next: ({ createStartEvent, createEndEvent, createGateway, createTask}) => {
            this.setState({ createStartEvent, createEndEvent, createGateway, createTask });
        },
        });

        this.subscriptions = [creationSub];
    }

    componentWillUnmount() {
        this.subscriptions.forEach(sub => sub.unsubscribe());
        this.subscriptions = [];
    }

    handleElementClick(type: PanelElementKind | 'end_event') {
        if (type === 'end_event') {
            appStore.startCreateEndEvent();
            return;
        }
        this.setState((prev) => ({
            openTypesFor: prev.openTypesFor === type ? null : type,
        }));
    }

    handleTypeSelect(type: PanelElementKind) {
        switch (type) {
            case 'start_event':
                appStore.startCreateStartEvent();
                break;
            case 'task':
                appStore.startCreateTask();
                break;
            case 'gateway':
                appStore.startCreateGateway();
                break;
        }
        this.setState({ openTypesFor: null });
    }

    render() {

        const { refPanelElementsRefProp } = this.props;
        const { openTypesFor } = this.state;

        return (
            <>
                <div
                    id="app__panel_elements"
                    ref={refPanelElementsRefProp}
                >
                    <button className="button_adding_item" onClick={() => this.handleElementClick('start_event')}>
                        <img src={CreateStartEvent} alt="Стартовое событие" />
                    </button>
                    <button className="button_adding_item" onClick={() => this.handleElementClick('task')}>
                        <img src={CreateTask} alt="Задача" />
                    </button>
                    <button className="button_adding_item" onClick={() => this.handleElementClick('gateway')}>
                        <img src={CreateGateway} alt="Шлюз" />
                    </button>
                    <button className="button_adding_item" onClick={() => this.handleElementClick('end_event')}>
                        <img src={CreateEndEvent} alt="Завершающее событие" />
                    </button>
                </div>

                {openTypesFor && (
                    <PanelElementTypes
                        elementType={openTypesFor}
                        onSelect={this.handleTypeSelect}
                    />
                )}
            </>
        );
    }

}

export default PanelElements;
