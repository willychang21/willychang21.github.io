import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles';
import { NotFound } from './NotFound';

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<NotFound />
	</StrictMode>
);
