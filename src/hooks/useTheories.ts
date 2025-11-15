import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getTheories,
  getTheoryById,
  createTheory,
  updateTheory,
  deleteTheory,
  getCategories,
  searchTheories,
} from "@/lib/theories";
import { Theory } from "@/types/database";

export function useTheories() {
  return useQuery({
    queryKey: ["theories"],
    queryFn: getTheories,
  });
}

export function useTheory(id: string) {
  return useQuery({
    queryKey: ["theory", id],
    queryFn: () => getTheoryById(id),
    enabled: !!id,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });
}

export function useSearchTheories(query: string) {
  return useQuery({
    queryKey: ["theories", "search", query],
    queryFn: () => searchTheories(query),
    enabled: query.length > 0,
  });
}

export function useCreateTheory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (theory: Partial<Theory>) => createTheory(theory),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["theories"] });
    },
  });
}

export function useUpdateTheory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Theory> }) =>
      updateTheory(id, updates),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["theories"] });
      queryClient.invalidateQueries({ queryKey: ["theory", variables.id] });
    },
  });
}

export function useDeleteTheory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteTheory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["theories"] });
    },
  });
}
