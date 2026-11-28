import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/Context/useAuth";
import {
  fetchMyTrails,
  fetchTrail,
  savePreview,
  fetchTrails,
  fetchTrailTrack,
  updateTrailWaypoints,
} from "@/components/Services/trailService";

// ბილიკი და ტრეკი ცალ-ცალკე (პარალელურად): სათაური და სტატისტიკა ტრეკს არ ელოდება

export function useTrail(id) {
  return useQuery({
    queryKey: ["trail", id],
    queryFn: () => fetchTrail(id),
    enabled: Boolean(id),
  });
}

export function useTrailTrack(id) {
  return useQuery({
    queryKey: ["trailTrack", id],
    queryFn: () => fetchTrailTrack(id),
    enabled: Boolean(id),
  });
}
// წერტილების შენახვა: წარმატების შემდეგ ქეში მაშინვე ახლდება (თავიდან ჩატვირთვის გარეშე)
export function useSaveWaypoints(id) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (waypoints) => updateTrailWaypoints(id, waypoints),
    onSuccess: (_, waypoints) => {
      queryClient.setQueryData(
        ["trailTrack", id],
        (old) => old && { ...old, waypoints },
      );
      queryClient.invalidateQueries({ queryKey: ["trail", id] });
    },
  });
}
export function useTrails() {
  return useQuery({ queryKey: ["trails"], queryFn: fetchTrails });
}
// შესული მომხმარებლის ბილიკები (ყველა სტატუსი)
export function useMyTrails() {
  const { user } = useAuth();
  const uid = user?.uid;
  return useQuery({
    queryKey: ["myTrails", uid],
    queryFn: () => fetchMyTrails(uid),
    enabled: Boolean(uid),
  });
}
// preview-ს არმქონე ბილიკი: სრული ტრეკის ჩატვირთვისას ერთხელ ვწერთ და ქეშს ადგილზე ვასწორებთ (თავიდან წაკითხვის გარეშე)
export function useBackfillPreview(trail, track) {
  const queryClient = useQueryClient();
  const id = trail?.id;
  const hasPreview = Boolean(trail?.preview);
  const coords = track?.coords;

  useEffect(() => {
    if (!id || hasPreview || !coords?.length) return;
    savePreview(id, coords)
      .then((preview) => {
        const patch = (list) => list?.map((tr) => (tr.id === id ? { ...tr, preview } : tr));
        queryClient.setQueriesData({ queryKey: ["myTrails"] }, patch);
        queryClient.setQueriesData({ queryKey: ["admin", "trails"] }, patch);
        queryClient.setQueriesData({ queryKey: ["trails"] }, patch);
      })
      .catch((err) => console.error("Preview not saved:", err));
  }, [id, hasPreview, coords, queryClient]);
}