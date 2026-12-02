import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { RouterProvider } from 'react-router/dom';
import AppRouter from './AppRouter.tsx';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import axios from 'axios';


const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) =>
        failureCount < 3 &&
        axios.isAxiosError(error) &&
        (!error.response || error.response.status >= 500)
    }
  }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={AppRouter} />
    </QueryClientProvider>
  </StrictMode>,
);
