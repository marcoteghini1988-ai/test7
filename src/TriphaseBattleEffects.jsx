import {reviewedFulmineShot} from './fulmineReviewedPolicy.js';
import {presentationAge} from './fleetNext/robotPresentationClock.js';
import {fulmineVfx} from './fulmineAuthoredVfx.js';
import React, {useEffect, useLayoutEffect, useRef} from 'react';
import {boardHullPoint} from './chainWeaponCanvas.js';
import {triphaseProfile} from './triphaseSpec.js';
import {drawTriphase, drawTriphaseFeed} from './triphaseRenderer.js';
import {playTriphaseAction} from './audio.js';

function slotCenter(root, board, who, index) {
  if (!Number.isInteger(index)) return null;
  const selector = who === 'A' ? '[data-fleet-weapon-slot="' + index + '"]' :
    '[data-weapon-actor="B"][data-weapon-slot="' + index + '"]';
  const node = root.querySelector(selector);
  return node ? boardHullPoint(node, board) : null;
}

export default function TriphaseBattleEffects({paths, startedAt,pace=1,clock=null}) {
  const ref = useRef(null), played = useRef(new Set()), stops = useRef([]);
  const active = paths.some(path => path.shot.triphaseFeeds?.length || triphaseProfile(path.shot.cardId));
  useEffect(() => {
    const stopAudio = () => { for (const stop of stops.current.splice(0)) stop(); };
    const visibility = () => { if (document.hidden) stopAudio(); };
    document.addEventListener('visibilitychange', visibility);
    return () => { stopAudio(); played.current.clear(); document.removeEventListener('visibilitychange', visibility); };
  }, [startedAt]);
  useLayoutEffect(() => {
    if (!active) return;
    const canvas = ref.current, root = canvas.closest('.f3d-approved-layout');
    const ctx = canvas.getContext('2d'); if (!ctx || !root) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), board = root.getBoundingClientRect();
    canvas.width = Math.round(450 * dpr); canvas.height = Math.round(800 * dpr); ctx.scale(dpr, dpr);
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const groupFeeds = new Map(), shots = [];
    for (const path of paths) {
      const {shot, profile, start} = path;
      const isPrimary = !!triphaseProfile(shot.cardId);
      if (isPrimary && !fulmineVfx(shot) && !reviewedFulmineShot(shot)) shots.push(path);
      for (const feed of shot.triphaseFeeds || []) {
        const key = [shot.visualGroupId, feed.machineId || feed.machineSlot, feed.cardId].join(':');
        const existing = groupFeeds.get(key);
        if (existing) {
          existing.blocked = existing.blocked && (shot.defenseBlocked || shot.actualDamage === 0);
          continue;
        }
        const feedProfile = triphaseProfile(feed.cardId);
        groupFeeds.set(key, {key, feed, profile: feedProfile, from: path.from, start,
          soloAudio: isPrimary && !fulmineVfx(shot) && !reviewedFulmineShot(shot) && feed.cardId === shot.cardId, blocked: shot.defenseBlocked || shot.actualDamage === 0,
          slot: slotCenter(root, board, shot.who, feed.machineSlot)});
      }
    }
    let frame;
    function draw(now) {
      let pending = false;
      ctx.clearRect(0, 0, 450, 800);
      for (const entry of groupFeeds.values()) {
        const {key, feed, profile, start, from, slot} = entry;
        const elapsed = presentationAge(clock,now,startedAt,pace) - start + profile.chargeMs;
        if (elapsed < profile.chargeMs) pending = true;
        if (elapsed >= 0 && elapsed < profile.chargeMs + profile.flightMs + profile.impactMs &&
          entry.soloAudio && !played.current.has(key) && !document.hidden) {
          played.current.add(key);
          const stop = playTriphaseAction(profile, {chained: feed.chained, blocked: entry.blocked}, elapsed);
          if (stop) stops.current.push(stop);
        }
        drawTriphaseFeed(ctx, slot, from, elapsed / profile.chargeMs, feed.chained, media.matches);
      }
      for (const path of shots) {
        const age = presentationAge(clock,now,startedAt,pace) - path.start;
        if (age < path.profile.flightMs + path.profile.impactMs) {
          pending = true; drawTriphase(ctx, path, age, media.matches);
        }
      }
      if (pending) frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw); return () => cancelAnimationFrame(frame);
  }, [active, paths, startedAt]);
  return active ? <canvas ref={ref} className="triphase-battle-effects" aria-hidden="true"/> : null;
}
