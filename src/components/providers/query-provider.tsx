"use client";

import { useState, type ReactNode } from "react";
import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";

import { ApiError } from "@/lib/api";

type QueryProviderProps = {
  children: ReactNode;
};

export default function QueryProvider({
  children,
}: QueryProviderProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60_000,

            retry: (failureCount, error) => {
              if (failureCount >= 1) {
                return false;
              }

              if (error instanceof ApiError) {
                return (
                  error.status === 408 ||
                  error.status === 429 ||
                  error.status >= 500
                );
              }

              return error instanceof TypeError;
            },
          },

          mutations: {
            retry: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}