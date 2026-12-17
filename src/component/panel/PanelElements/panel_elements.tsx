import React, { Component } from "react";
import { Subscription } from 'rxjs';
import { appStore } from '../../../store/appStore';

import CreateStartEvent from '../../../assets/create_start_event.svg';
import CreateEndEvent from '../../../assets/create_end_event.svg';
import CreateGateway from '../../../assets/create_gateway.svg';
import CreateTask from '../../../assets/create_task.svg';

interface ManagerState {
  createStartEvent: boolean;
  createEndEvent: boolean;
  createGateway: boolean;
  createTask: boolean;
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
            createTask: false
        };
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

    render() {

        const { refPanelElementsRefProp } = this.props;
        const { createStartEvent, createEndEvent } = this.state;

        return (
            <div
                id="app__panel_elements"
                ref={refPanelElementsRefProp}
            >
                <div>
                    <button className="button_adding_item" onClick={appStore.startCreateStartEvent}>
                        <img src={CreateStartEvent}/>
                    </button>
                    <button className="button_adding_item" onClick={appStore.startCreateEndEvent}>
                        <img src={CreateEndEvent}/>
                    </button>
                </div>
                <div>
                    <button className="button_adding_item" onClick={appStore.startCreateGateway}>
                        <img src={CreateGateway}/>
                    </button>
                    <button className="button_adding_item" onClick={appStore.startCreateTask}>
                        <img src={CreateTask}/>
                    </button>
                </div>
            </div>
        );
    }

}

export default PanelElements;