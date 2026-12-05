import React from 'react';
import {createRoot} from 'react-dom/client';
import {HangarScene} from './HangarPrototype.jsx';
import './HangarPrototype.css';
document.body.classList.add('hangar-preview-body');
createRoot(document.getElementById('root')).render(<HangarScene reviewMode prototype/>);
