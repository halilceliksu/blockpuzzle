import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type React from 'react';
import { canPlacePiece, previewPlacement } from '../engine/boardEngine';
import type { BoardGrid, ClearPreview, TrayPiece } from '../types/game';

export interface DragPoint {
  x: number;
  y: number;
}

export interface GridCoord {
  row: number;
  col: number;
}

export type DragPointerType = 'mouse' | 'touch' | 'pen';

export interface DragBoardMetrics {
  originX: number;
  originY: number;
  cellSize: number;
  stepX: number;
  stepY: number;
  boardLeft: number;
  boardTop: number;
  boardRight: number;
  boardBottom: number;
}

export interface UseDragControllerParams {
  grid: BoardGrid;
  tray: TrayPiece[];
  boardSize: number;
  enableSubgridClear?: boolean;
  boardGridRef: React.RefObject<HTMLDivElement | null>;
  holdVaultRef?: React.RefObject<HTMLElement | null>;
  canHoldPiece?: boolean;
  disabled?: boolean;
  onPlacePiece: (pieceUid: string, row: number, col: number) => boolean;
  onDropOnHoldVault?: (pieceUid: string, fromCenter: DragPoint) => boolean;
  onPickup?: (piece: TrayPiece) => void;
  onHoverSnap?: (origin: GridCoord, willClear: boolean) => void;
  onInvalidDrop?: (pieceUid: string) => void;
  onSelectPiece?: (piece: TrayPiece | null) => void;
}

export interface UseDragControllerResult {
  draggingPiece: TrayPiece | null;
  pointerPos: DragPoint | null;
  pointerType: DragPointerType;
  floatingPos: DragPoint | null;
  floatingPieceRef: React.RefObject<HTMLDivElement | null>;
  boardCellSize: number;
  hoveredOrigin: GridCoord | null;
  clearPreview: ClearPreview | null;
  isHoveringHoldVault: boolean;
  selectedPieceUid: string | null;
  activePreviewPiece: TrayPiece | null;
  invalidFlashPieceUid: string | null;
  handlePiecePointerDown: (
    piece: TrayPiece,
    event: React.PointerEvent<HTMLElement>,
  ) => void;
  toggleSelectPiece: (piece: TrayPiece) => void;
  selectPieceByUid: (pieceUid: string | null) => void;
  clearSelection: () => void;
  handleBoardCellHover: (row: number, col: number) => void;
  handleBoardLeave: () => void;
  handleBoardCellClick: (row: number, col: number) => boolean;
}

const TAP_MAX_DISTANCE_PX = 8;
const TAP_MAX_DURATION_MS = 260;
const DRAG_START_DISTANCE_PX = 4;
const HOLD_TO_DRAG_MS = 120;
const INVALID_FLASH_MS = 420;
const HOLD_VAULT_HIT_PAD_PX = 14;
const MAGNETIC_MAX_AXIS_DELTA = 0.6;
const MAGNETIC_MAX_EUCLIDEAN = 0.7;

export function getDragLiftOffset(pointerType: DragPointerType): number {
  if (pointerType === 'touch') return 86;
  if (pointerType === 'pen') return 46;
  return 18;
}

function normalizePointerType(raw: string): DragPointerType {
  if (raw === 'touch' || raw === 'pen') return raw;
  return 'mouse';
}

function isPointInsideRect(
  x: number,
  y: number,
  rect: DOMRect,
  pad: number,
): boolean {
  return (
    x >= rect.left - pad &&
    x <= rect.right + pad &&
    y >= rect.top - pad &&
    y <= rect.bottom + pad
  );
}

function measureHoldVaultRect(holdVaultEl: HTMLElement | null): DOMRect | null {
  const el =
    holdVaultEl ??
    (typeof document !== 'undefined'
      ? document.querySelector<HTMLElement>('[data-hold-vault="true"]')
      : null);
  if (!el) return null;
  const rect = el.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  return rect;
}

function hitTestHoldVaultRect(
  rect: DOMRect | null,
  pointerX: number,
  pointerY: number,
  pointerType: DragPointerType,
): boolean {
  if (!rect) return false;
  const liftY = getDragLiftOffset(pointerType);
  return (
    isPointInsideRect(pointerX, pointerY, rect, HOLD_VAULT_HIT_PAD_PX) ||
    isPointInsideRect(pointerX, pointerY - liftY, rect, HOLD_VAULT_HIT_PAD_PX)
  );
}

function applyFloatingPieceTransform(
  el: HTMLDivElement | null,
  pointerX: number,
  pointerY: number,
  pointerType: DragPointerType,
): void {
  if (!el) return;
  const liftY = getDragLiftOffset(pointerType);
  el.style.transform = `translate3d(${pointerX}px, ${pointerY - liftY}px, 0) translate(-50%, -50%)`;
}

export function measureBoardMetrics(
  gridEl: HTMLDivElement | null,
  boardSize: number,
): DragBoardMetrics | null {
  if (!gridEl || boardSize <= 0) return null;

  const gridRect = gridEl.getBoundingClientRect();
  if (gridRect.width <= 0 || gridRect.height <= 0) return null;

  const firstCell = gridEl.querySelector<HTMLElement>('[data-row="0"][data-col="0"]');
  const lastIdx = boardSize - 1;
  const lastCell = gridEl.querySelector<HTMLElement>(
    `[data-row="${lastIdx}"][data-col="${lastIdx}"]`,
  );

  if (firstCell && lastCell) {
    const firstRect = firstCell.getBoundingClientRect();
    const lastRect = lastCell.getBoundingClientRect();

    if (firstRect.width > 0 && firstRect.height > 0) {
      const stepX =
        boardSize > 1 ? (lastRect.left - firstRect.left) / (boardSize - 1) : firstRect.width;
      const stepY =
        boardSize > 1 ? (lastRect.top - firstRect.top) / (boardSize - 1) : firstRect.height;

      return {
        originX: firstRect.left,
        originY: firstRect.top,
        cellSize: firstRect.width,
        stepX: stepX > 0 ? stepX : firstRect.width,
        stepY: stepY > 0 ? stepY : firstRect.height,
        boardLeft: firstRect.left,
        boardTop: firstRect.top,
        boardRight: lastRect.right,
        boardBottom: lastRect.bottom,
      };
    }
  }

  const fallbackCell = gridRect.width / boardSize;
  const fallbackStepY = gridRect.height / boardSize;
  return {
    originX: gridRect.left,
    originY: gridRect.top,
    cellSize: fallbackCell,
    stepX: fallbackCell,
    stepY: fallbackStepY,
    boardLeft: gridRect.left,
    boardTop: gridRect.top,
    boardRight: gridRect.right,
    boardBottom: gridRect.bottom,
  };
}

function resolveMagneticOrigin(
  grid: BoardGrid,
  piece: TrayPiece,
  pointerX: number,
  pointerY: number,
  pointerType: DragPointerType,
  metrics: DragBoardMetrics,
  boardSize: number,
): GridCoord | null {
  const liftY = getDragLiftOffset(pointerType);
  const visualCenterX = pointerX;
  const visualCenterY = pointerY - liftY;

  const previewGap = metrics.cellSize >= 28 ? 3 : 2;
  const pieceWidthPx = piece.width * metrics.cellSize + (piece.width - 1) * previewGap;
  const pieceHeightPx = piece.height * metrics.cellSize + (piece.height - 1) * previewGap;

  const pieceLeft = visualCenterX - pieceWidthPx / 2;
  const pieceTop = visualCenterY - pieceHeightPx / 2;
  const pieceRight = pieceLeft + pieceWidthPx;
  const pieceBottom = pieceTop + pieceHeightPx;

  const marginX = metrics.stepX * 0.9;
  const marginY = metrics.stepY * 0.9;

  if (
    pieceRight < metrics.boardLeft - marginX ||
    pieceLeft > metrics.boardRight + marginX ||
    pieceBottom < metrics.boardTop - marginY ||
    pieceTop > metrics.boardBottom + marginY
  ) {
    return null;
  }

  const cell0CenterX = pieceLeft + metrics.cellSize / 2;
  const cell0CenterY = pieceTop + metrics.cellSize / 2;
  const boardCell0CenterX = metrics.originX + metrics.cellSize / 2;
  const boardCell0CenterY = metrics.originY + metrics.cellSize / 2;

  const floatCol = (cell0CenterX - boardCell0CenterX) / metrics.stepX;
  const floatRow = (cell0CenterY - boardCell0CenterY) / metrics.stepY;

  const nearestRow = Math.round(floatRow);
  const nearestCol = Math.round(floatCol);

  if (canPlacePiece(grid, piece, nearestRow, nearestCol)) {
    return { row: nearestRow, col: nearestCol };
  }

  let bestCandidate: GridCoord | null = null;
  let bestDist = Infinity;

  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      if (dr === 0 && dc === 0) continue;
      const candRow = nearestRow + dr;
      const candCol = nearestCol + dc;

      const deltaR = Math.abs(candRow - floatRow);
      const deltaC = Math.abs(candCol - floatCol);
      if (deltaR > MAGNETIC_MAX_AXIS_DELTA || deltaC > MAGNETIC_MAX_AXIS_DELTA) {
        continue;
      }

      const dist = Math.hypot(deltaR, deltaC);
      if (dist <= MAGNETIC_MAX_EUCLIDEAN && dist < bestDist) {
        if (canPlacePiece(grid, piece, candRow, candCol)) {
          bestDist = dist;
          bestCandidate = { row: candRow, col: candCol };
        }
      }
    }
  }

  if (bestCandidate) {
    return bestCandidate;
  }

  // Only show a drop shadow when the piece actually fits here; no shadow over occupied cells!
  return null;
}

function resolveTapPlaceOrigin(
  grid: BoardGrid,
  piece: TrayPiece,
  targetRow: number,
  targetCol: number,
): GridCoord {
  const centeredRow = targetRow - Math.floor((piece.height - 1) / 2);
  const centeredCol = targetCol - Math.floor((piece.width - 1) / 2);

  if (canPlacePiece(grid, piece, centeredRow, centeredCol)) {
    return { row: centeredRow, col: centeredCol };
  }

  let bestOrigin: GridCoord | null = null;
  let bestScore = Infinity;
  const centerDr = (piece.height - 1) / 2;
  const centerDc = (piece.width - 1) / 2;

  for (const offset of piece.cells) {
    const originRow = targetRow - offset.dr;
    const originCol = targetCol - offset.dc;
    if (canPlacePiece(grid, piece, originRow, originCol)) {
      const distFromCenter = Math.hypot(offset.dr - centerDr, offset.dc - centerDc);
      if (distFromCenter < bestScore) {
        bestScore = distFromCenter;
        bestOrigin = { row: originRow, col: originCol };
      }
    }
  }

  if (bestOrigin) {
    return bestOrigin;
  }

  if (canPlacePiece(grid, piece, targetRow, targetCol)) {
    return { row: targetRow, col: targetCol };
  }

  return { row: centeredRow, col: centeredCol };
}

interface PendingPointerSession {
  piece: TrayPiece;
  pointerId: number;
  pointerType: DragPointerType;
  startX: number;
  startY: number;
  originCenter: DragPoint;
  latestX: number;
  latestY: number;
  startTime: number;
  movedBeyondTap: boolean;
  dragActivated: boolean;
  metrics: DragBoardMetrics | null;
  holdVaultRect: DOMRect | null;
}

export function useDragController({
  grid,
  tray,
  boardSize,
  enableSubgridClear = false,
  boardGridRef,
  holdVaultRef,
  canHoldPiece = false,
  disabled = false,
  onPlacePiece,
  onDropOnHoldVault,
  onPickup,
  onHoverSnap,
  onInvalidDrop,
  onSelectPiece,
}: UseDragControllerParams): UseDragControllerResult {
  const [draggingPiece, setDraggingPiece] = useState<TrayPiece | null>(null);
  const [pointerPos, setPointerPos] = useState<DragPoint | null>(null);
  const [pointerType, setPointerType] = useState<DragPointerType>('mouse');
  const [boardCellSize, setBoardCellSize] = useState<number>(44);
  const [hoveredOrigin, setHoveredOrigin] = useState<GridCoord | null>(null);
  const [clearPreview, setClearPreview] = useState<ClearPreview | null>(null);
  const [isHoveringHoldVault, setIsHoveringHoldVault] = useState<boolean>(false);
  const [selectedPieceUid, setSelectedPieceUid] = useState<string | null>(null);
  const [invalidFlashPieceUid, setInvalidFlashPieceUid] = useState<string | null>(null);

  const gridRef = useRef<BoardGrid>(grid);
  gridRef.current = grid;

  const trayRef = useRef<TrayPiece[]>(tray);
  trayRef.current = tray;

  const boardSizeRef = useRef<number>(boardSize);
  boardSizeRef.current = boardSize;

  const enableSubgridClearRef = useRef<boolean>(enableSubgridClear);
  enableSubgridClearRef.current = enableSubgridClear;

  const canHoldPieceRef = useRef<boolean>(canHoldPiece);
  canHoldPieceRef.current = canHoldPiece;

  const disabledRef = useRef<boolean>(disabled);
  disabledRef.current = disabled;

  const onPlacePieceRef = useRef(onPlacePiece);
  onPlacePieceRef.current = onPlacePiece;

  const onDropOnHoldVaultRef = useRef(onDropOnHoldVault);
  onDropOnHoldVaultRef.current = onDropOnHoldVault;

  const onPickupRef = useRef(onPickup);
  onPickupRef.current = onPickup;

  const onHoverSnapRef = useRef(onHoverSnap);
  onHoverSnapRef.current = onHoverSnap;

  const onInvalidDropRef = useRef(onInvalidDrop);
  onInvalidDropRef.current = onInvalidDrop;

  const onSelectPieceRef = useRef(onSelectPiece);
  onSelectPieceRef.current = onSelectPiece;

  const sessionRef = useRef<PendingPointerSession | null>(null);
  const floatingPieceRef = useRef<HTMLDivElement | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const invalidFlashTimerRef = useRef<number | null>(null);
  const lastSnappedOriginRef = useRef<GridCoord | null>(null);
  const lastPreviewUidRef = useRef<string | null>(null);
  const lastHoveringHoldRef = useRef<boolean>(false);

  const triggerInvalidFlash = useCallback((pieceUid: string) => {
    if (invalidFlashTimerRef.current !== null) {
      window.clearTimeout(invalidFlashTimerRef.current);
    }
    setInvalidFlashPieceUid(pieceUid);
    onInvalidDropRef.current?.(pieceUid);
    invalidFlashTimerRef.current = window.setTimeout(() => {
      invalidFlashTimerRef.current = null;
      setInvalidFlashPieceUid((current) => (current === pieceUid ? null : current));
    }, INVALID_FLASH_MS);
  }, []);

  const clearHoverState = useCallback(() => {
    lastSnappedOriginRef.current = null;
    lastPreviewUidRef.current = null;
    setHoveredOrigin(null);
    setClearPreview(null);
    if (lastHoveringHoldRef.current) {
      lastHoveringHoldRef.current = false;
      setIsHoveringHoldVault(false);
    }
  }, []);

  const cancelScheduledTimers = useCallback(() => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  const updateDragPreview = useCallback(
    (
      piece: TrayPiece,
      x: number,
      y: number,
      pType: DragPointerType,
      metrics: DragBoardMetrics | null,
      holdVaultRect: DOMRect | null,
    ) => {
      const overHold =
        canHoldPieceRef.current &&
        hitTestHoldVaultRect(holdVaultRect, x, y, pType);

      if (overHold !== lastHoveringHoldRef.current) {
        lastHoveringHoldRef.current = overHold;
        setIsHoveringHoldVault(overHold);
      }

      if (overHold) {
        if (lastSnappedOriginRef.current !== null) {
          lastSnappedOriginRef.current = null;
          lastPreviewUidRef.current = null;
          setHoveredOrigin(null);
          setClearPreview(null);
        }
        return;
      }

      const resolvedMetrics =
        metrics ?? measureBoardMetrics(boardGridRef.current, boardSizeRef.current);

      if (!resolvedMetrics) {
        if (lastSnappedOriginRef.current !== null) {
          lastSnappedOriginRef.current = null;
          lastPreviewUidRef.current = null;
          setHoveredOrigin(null);
          setClearPreview(null);
        }
        return;
      }

      const nextOrigin = resolveMagneticOrigin(
        gridRef.current,
        piece,
        x,
        y,
        pType,
        resolvedMetrics,
        boardSizeRef.current,
      );

      const prev = lastSnappedOriginRef.current;
      const sameOrigin =
        prev?.row === nextOrigin?.row &&
        prev?.col === nextOrigin?.col &&
        lastPreviewUidRef.current === piece.uid;

      if (sameOrigin) {
        return;
      }

      lastSnappedOriginRef.current = nextOrigin;
      lastPreviewUidRef.current = nextOrigin ? piece.uid : null;
      setHoveredOrigin(nextOrigin);

      if (nextOrigin) {
        const preview = previewPlacement(
          gridRef.current,
          piece,
          nextOrigin.row,
          nextOrigin.col,
          enableSubgridClearRef.current,
        );
        setClearPreview(preview);
        if (preview.valid) {
          const willClear =
            preview.willClearRows.length > 0 ||
            preview.willClearCols.length > 0 ||
            (preview.willClearSubgrids?.length ?? 0) > 0;
          onHoverSnapRef.current?.(nextOrigin, willClear);
        }
      } else {
        setClearPreview(null);
      }
    },
    [boardGridRef],
  );

  const activateDragSession = useCallback(
    (session: PendingPointerSession) => {
      if (session.dragActivated) return;
      session.dragActivated = true;

      const freshMetrics =
        session.metrics ?? measureBoardMetrics(boardGridRef.current, boardSizeRef.current);
      session.metrics = freshMetrics;
      session.holdVaultRect =
        session.holdVaultRect ?? measureHoldVaultRect(holdVaultRef?.current ?? null);
      if (freshMetrics) {
        const rounded = Math.round(freshMetrics.cellSize);
        setBoardCellSize((prev) => (prev === rounded ? prev : rounded));
      }

      setSelectedPieceUid(null);
      setDraggingPiece(session.piece);
      setPointerType(session.pointerType);
      setPointerPos({ x: session.latestX, y: session.latestY });
      onPickupRef.current?.(session.piece);

      updateDragPreview(
        session.piece,
        session.latestX,
        session.latestY,
        session.pointerType,
        freshMetrics,
        session.holdVaultRect,
      );
    },
    [boardGridRef, holdVaultRef, updateDragPreview],
  );

  const detachWindowListenersRef = useRef<(() => void) | null>(null);

  const endDragSession = useCallback(() => {
    cancelScheduledTimers();
    if (detachWindowListenersRef.current) {
      detachWindowListenersRef.current();
      detachWindowListenersRef.current = null;
    }
    sessionRef.current = null;
    setDraggingPiece(null);
    setPointerPos(null);
    clearHoverState();
  }, [cancelScheduledTimers, clearHoverState]);

  const toggleSelectPiece = useCallback(
    (piece: TrayPiece) => {
      if (disabledRef.current || piece.placed) return;
      if (!piece.canFit) {
        triggerInvalidFlash(piece.uid);
        return;
      }

      clearHoverState();
      setSelectedPieceUid((prev) => {
        const next = prev === piece.uid ? null : piece.uid;
        onSelectPieceRef.current?.(next ? piece : null);
        return next;
      });
    },
    [clearHoverState, triggerInvalidFlash],
  );

  const selectPieceByUid = useCallback(
    (pieceUid: string | null) => {
      if (disabledRef.current) return;
      clearHoverState();
      if (pieceUid === null) {
        setSelectedPieceUid(null);
        onSelectPieceRef.current?.(null);
        return;
      }
      const target = trayRef.current.find(
        (item) => item.uid === pieceUid && !item.placed,
      );
      if (!target) return;
      if (!target.canFit) {
        triggerInvalidFlash(target.uid);
        return;
      }
      setSelectedPieceUid(target.uid);
      onSelectPieceRef.current?.(target);
    },
    [clearHoverState, triggerInvalidFlash],
  );

  const clearSelection = useCallback(() => {
    setSelectedPieceUid(null);
    clearHoverState();
    onSelectPieceRef.current?.(null);
  }, [clearHoverState]);

  const handlePiecePointerDown = useCallback(
    (piece: TrayPiece, event: React.PointerEvent<HTMLElement>) => {
      if (disabledRef.current || piece.placed) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;

      // Allow dragging even an unplaceable piece directly to Hold Vault when Hold is available!
      if (!piece.canFit && !canHoldPieceRef.current) {
        triggerInvalidFlash(piece.uid);
        return;
      }

      if (sessionRef.current) {
        endDragSession();
      }

      const pType = normalizePointerType(event.pointerType);
      const metrics = measureBoardMetrics(boardGridRef.current, boardSizeRef.current);
      const holdVaultRect = canHoldPieceRef.current
        ? measureHoldVaultRect(holdVaultRef?.current ?? null)
        : null;
      if (metrics) {
        const rounded = Math.round(metrics.cellSize);
        setBoardCellSize((prev) => (prev === rounded ? prev : rounded));
      }

      const slotRect = event.currentTarget.getBoundingClientRect();
      const originCenter: DragPoint = {
        x: slotRect.left + slotRect.width * 0.5,
        y: slotRect.top + slotRect.height * 0.5,
      };

      const session: PendingPointerSession = {
        piece,
        pointerId: event.pointerId,
        pointerType: pType,
        startX: event.clientX,
        startY: event.clientY,
        originCenter,
        latestX: event.clientX,
        latestY: event.clientY,
        startTime: performance.now(),
        movedBeyondTap: false,
        dragActivated: false,
        metrics,
        holdVaultRect,
      };
      sessionRef.current = session;

      holdTimerRef.current = window.setTimeout(() => {
        holdTimerRef.current = null;
        if (sessionRef.current === session && !session.dragActivated) {
          activateDragSession(session);
        }
      }, HOLD_TO_DRAG_MS);

      const flushPointerFrame = () => {
        rafIdRef.current = null;
        const active = sessionRef.current;
        if (!active || !active.dragActivated) return;

        // Direct-DOM GPU transform update — zero React re-renders during drag motion!
        applyFloatingPieceTransform(
          floatingPieceRef.current,
          active.latestX,
          active.latestY,
          active.pointerType,
        );
        updateDragPreview(
          active.piece,
          active.latestX,
          active.latestY,
          active.pointerType,
          active.metrics,
          active.holdVaultRect,
        );
      };

      const onWindowPointerMove = (moveEvent: PointerEvent) => {
        const active = sessionRef.current;
        if (!active || moveEvent.pointerId !== active.pointerId) return;

        active.latestX = moveEvent.clientX;
        active.latestY = moveEvent.clientY;

        const dist = Math.hypot(
          moveEvent.clientX - active.startX,
          moveEvent.clientY - active.startY,
        );

        if (dist >= TAP_MAX_DISTANCE_PX) {
          active.movedBeyondTap = true;
        }

        if (!active.dragActivated && dist >= DRAG_START_DISTANCE_PX) {
          if (holdTimerRef.current !== null) {
            window.clearTimeout(holdTimerRef.current);
            holdTimerRef.current = null;
          }
          activateDragSession(active);
          return;
        }

        if (active.dragActivated && rafIdRef.current === null) {
          rafIdRef.current = window.requestAnimationFrame(flushPointerFrame);
        }
      };

      const onWindowPointerUp = (upEvent: PointerEvent) => {
        const active = sessionRef.current;
        if (!active || upEvent.pointerId !== active.pointerId) return;

        const totalDist = Math.hypot(
          upEvent.clientX - active.startX,
          upEvent.clientY - active.startY,
        );
        const elapsed = performance.now() - active.startTime;
        const isQuickTap =
          !active.movedBeyondTap &&
          totalDist < TAP_MAX_DISTANCE_PX &&
          elapsed < TAP_MAX_DURATION_MS;

        const wasDragging = active.dragActivated;
        const freshMetrics =
          active.metrics ?? measureBoardMetrics(boardGridRef.current, boardSizeRef.current);
        const holdRect =
          active.holdVaultRect ?? measureHoldVaultRect(holdVaultRef?.current ?? null);

        const droppedOnHold =
          wasDragging &&
          hitTestHoldVaultRect(
            holdRect,
            upEvent.clientX,
            upEvent.clientY,
            active.pointerType,
          );

        endDragSession();

        if (isQuickTap) {
          toggleSelectPiece(active.piece);
          return;
        }

        if (!wasDragging) {
          return;
        }

        if (droppedOnHold) {
          if (canHoldPieceRef.current && onDropOnHoldVaultRef.current) {
            const heldOk = onDropOnHoldVaultRef.current(
              active.piece.uid,
              active.originCenter,
            );
            if (!heldOk) {
              triggerInvalidFlash(active.piece.uid);
            }
          } else {
            triggerInvalidFlash(active.piece.uid);
          }
          return;
        }

        if (!freshMetrics) {
          return;
        }

        const finalOrigin = resolveMagneticOrigin(
          gridRef.current,
          active.piece,
          upEvent.clientX,
          upEvent.clientY,
          active.pointerType,
          freshMetrics,
          boardSizeRef.current,
        );

        if (finalOrigin) {
          const placed = onPlacePieceRef.current(
            active.piece.uid,
            finalOrigin.row,
            finalOrigin.col,
          );
          if (!placed) {
            triggerInvalidFlash(active.piece.uid);
          }
        } else {
          const boardBottomLimit = freshMetrics.boardBottom + freshMetrics.stepY * 0.4;
          if (upEvent.clientY - getDragLiftOffset(active.pointerType) <= boardBottomLimit) {
            triggerInvalidFlash(active.piece.uid);
          }
        }
      };

      const onWindowPointerCancel = (cancelEvent: PointerEvent) => {
        const active = sessionRef.current;
        if (!active || cancelEvent.pointerId !== active.pointerId) return;
        endDragSession();
      };

      const onWindowBlur = () => {
        if (sessionRef.current) {
          endDragSession();
        }
      };

      window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
      window.addEventListener('pointerup', onWindowPointerUp);
      window.addEventListener('pointercancel', onWindowPointerCancel);
      window.addEventListener('blur', onWindowBlur);

      detachWindowListenersRef.current = () => {
        window.removeEventListener('pointermove', onWindowPointerMove);
        window.removeEventListener('pointerup', onWindowPointerUp);
        window.removeEventListener('pointercancel', onWindowPointerCancel);
        window.removeEventListener('blur', onWindowBlur);
      };
    },
    [
      activateDragSession,
      boardGridRef,
      endDragSession,
      holdVaultRef,
      toggleSelectPiece,
      triggerInvalidFlash,
    ],
  );

  const selectedPiece =
    selectedPieceUid !== null
      ? (tray.find((item) => item.uid === selectedPieceUid && !item.placed && item.canFit) ??
        null)
      : null;

  useEffect(() => {
    if (selectedPieceUid !== null && !selectedPiece) {
      setSelectedPieceUid(null);
      clearHoverState();
    }
  }, [selectedPieceUid, selectedPiece, clearHoverState]);

  useEffect(() => {
    if (disabled) {
      if (sessionRef.current) {
        endDragSession();
      }
      setSelectedPieceUid(null);
      clearHoverState();
    }
  }, [disabled, endDragSession, clearHoverState]);

  useEffect(() => {
    const syncSize = () => {
      const metrics = measureBoardMetrics(boardGridRef.current, boardSize);
      if (metrics) {
        setBoardCellSize(Math.round(metrics.cellSize));
      }
    };
    syncSize();
    const raf = window.requestAnimationFrame(syncSize);
    window.addEventListener('resize', syncSize, { passive: true });

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && boardGridRef.current) {
      ro = new ResizeObserver(syncSize);
      ro.observe(boardGridRef.current);
    }

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', syncSize);
      ro?.disconnect();
    };
  }, [boardGridRef, boardSize]);

  useEffect(() => {
    return () => {
      cancelScheduledTimers();
      if (detachWindowListenersRef.current) {
        detachWindowListenersRef.current();
        detachWindowListenersRef.current = null;
      }
      if (invalidFlashTimerRef.current !== null) {
        window.clearTimeout(invalidFlashTimerRef.current);
        invalidFlashTimerRef.current = null;
      }
    };
  }, [cancelScheduledTimers]);

  const handleBoardCellHover = useCallback(
    (row: number, col: number) => {
      if (disabledRef.current || sessionRef.current?.dragActivated) return;
      if (!selectedPieceUid) return;

      const piece = trayRef.current.find(
        (item) => item.uid === selectedPieceUid && !item.placed && item.canFit,
      );
      if (!piece) return;

      const origin = resolveTapPlaceOrigin(gridRef.current, piece, row, col);
      const prev = lastSnappedOriginRef.current;
      if (
        prev?.row === origin.row &&
        prev?.col === origin.col &&
        lastPreviewUidRef.current === piece.uid
      ) {
        return;
      }

      const nextPreview = previewPlacement(
        gridRef.current,
        piece,
        origin.row,
        origin.col,
        enableSubgridClearRef.current,
      );
      if (nextPreview.valid) {
        lastSnappedOriginRef.current = origin;
        lastPreviewUidRef.current = piece.uid;
        setHoveredOrigin(origin);
        setClearPreview(nextPreview);
      } else {
        lastSnappedOriginRef.current = null;
        lastPreviewUidRef.current = null;
        setHoveredOrigin(null);
        setClearPreview(null);
      }
    },
    [selectedPieceUid],
  );

  const handleBoardLeave = useCallback(() => {
    if (sessionRef.current?.dragActivated) return;
    if (selectedPieceUid) {
      clearHoverState();
    }
  }, [selectedPieceUid, clearHoverState]);

  const handleBoardCellClick = useCallback(
    (row: number, col: number): boolean => {
      if (disabledRef.current || sessionRef.current?.dragActivated) return false;
      if (!selectedPieceUid) return false;

      const piece = trayRef.current.find(
        (item) => item.uid === selectedPieceUid && !item.placed && item.canFit,
      );
      if (!piece) return false;

      const origin = resolveTapPlaceOrigin(gridRef.current, piece, row, col);
      if (canPlacePiece(gridRef.current, piece, origin.row, origin.col)) {
        const placed = onPlacePieceRef.current(piece.uid, origin.row, origin.col);
        if (placed) {
          setSelectedPieceUid(null);
          clearHoverState();
          return true;
        }
      }

      triggerInvalidFlash(piece.uid);
      return false;
    },
    [selectedPieceUid, clearHoverState, triggerInvalidFlash],
  );

  // Keep the mounted floating drag element synced immediately on activation
  useLayoutEffect(() => {
    const active = sessionRef.current;
    if (draggingPiece && active?.dragActivated && floatingPieceRef.current) {
      applyFloatingPieceTransform(
        floatingPieceRef.current,
        active.latestX,
        active.latestY,
        active.pointerType,
      );
    }
  }, [draggingPiece]);

  const floatingPos: DragPoint | null =
    draggingPiece && pointerPos
      ? {
          x: pointerPos.x,
          y: pointerPos.y - getDragLiftOffset(pointerType),
        }
      : null;

  const activePreviewPiece = draggingPiece ?? selectedPiece;

  return {
    draggingPiece,
    pointerPos,
    pointerType,
    floatingPos,
    floatingPieceRef,
    boardCellSize,
    hoveredOrigin,
    clearPreview,
    isHoveringHoldVault,
    selectedPieceUid,
    activePreviewPiece,
    invalidFlashPieceUid,
    handlePiecePointerDown,
    toggleSelectPiece,
    selectPieceByUid,
    clearSelection,
    handleBoardCellHover,
    handleBoardLeave,
    handleBoardCellClick,
  };
}
