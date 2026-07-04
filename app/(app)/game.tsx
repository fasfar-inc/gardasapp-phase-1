import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { RotateCcw } from "lucide-react-native";
import { Header } from "@/components/Header";
import { Screen } from "@/components/Screen";
import { colors, radius, shadow, spacing } from "@/theme";

type GamePhase = "ready" | "running" | "over";

const boardHeight = 286;
const groundHeight = 52;
const runnerSize = 38;
const runnerX = 42;
const obstacleWidth = 30;
const obstacleHeight = 48;

export default function GameScreen() {
  const { width } = useWindowDimensions();
  const boardWidth = Math.min(width - spacing.xl * 2, 430);
  const [phase, setPhase] = useState<GamePhase>("ready");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [runnerY, setRunnerY] = useState(0);
  const [obstacleX, setObstacleX] = useState(boardWidth - 48);

  const phaseRef = useRef<GamePhase>("ready");
  const velocityRef = useRef(0);
  const runnerYRef = useRef(0);
  const obstacleXRef = useRef(boardWidth - 48);
  const scoreRef = useRef(0);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    obstacleXRef.current = boardWidth - 48;
    setObstacleX(boardWidth - 48);
  }, [boardWidth]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (phaseRef.current !== "running") {
        return;
      }

      velocityRef.current -= 0.78;
      runnerYRef.current = Math.max(0, runnerYRef.current + velocityRef.current);
      if (runnerYRef.current === 0 && velocityRef.current < 0) {
        velocityRef.current = 0;
      }

      scoreRef.current += 1;
      const speed = 4.3 + Math.min(3, scoreRef.current / 320);
      obstacleXRef.current -= speed;

      if (obstacleXRef.current < -obstacleWidth) {
        obstacleXRef.current = boardWidth + 54 + Math.random() * 120;
      }

      const runnerRight = runnerX + runnerSize;
      const obstacleRight = obstacleXRef.current + obstacleWidth;
      const overlapsX = obstacleXRef.current < runnerRight && obstacleRight > runnerX + 6;
      const overlapsY = runnerYRef.current < obstacleHeight - 8;

      if (overlapsX && overlapsY) {
        phaseRef.current = "over";
        setPhase("over");
        setBest((value) => Math.max(value, scoreRef.current));
      }

      setRunnerY(runnerYRef.current);
      setObstacleX(obstacleXRef.current);
      setScore(scoreRef.current);
    }, 16);

    return () => clearInterval(timer);
  }, [boardWidth]);

  function startGame() {
    scoreRef.current = 0;
    runnerYRef.current = 0;
    velocityRef.current = 0;
    obstacleXRef.current = boardWidth - 48;
    setScore(0);
    setRunnerY(0);
    setObstacleX(boardWidth - 48);
    setPhase("running");
  }

  function jump() {
    if (phaseRef.current !== "running") {
      startGame();
      return;
    }

    if (runnerYRef.current < 4) {
      velocityRef.current = 13.8;
      runnerYRef.current = 2;
    }
  }

  return (
    <Screen style={styles.screen}>
      <Header title="Runner" subtitle="GARDAŞ mini game" />
      <View style={styles.intro}>
        <Text style={styles.title}>Run while the signal is down.</Text>
        <Text style={styles.copy}>Tap anywhere to jump. Clear every cactus and chase your best score.</Text>
      </View>

      <Pressable onPress={jump} style={[styles.board, shadow.soft, { width: boardWidth, height: boardHeight }]}>
        <View style={styles.scoreRow}>
          <View>
            <Text style={styles.scoreLabel}>Score</Text>
            <Text style={styles.scoreValue}>{score.toString().padStart(5, "0")}</Text>
          </View>
          <View style={styles.bestBox}>
            <Text style={styles.scoreLabel}>Best</Text>
            <Text style={styles.scoreValue}>{best.toString().padStart(5, "0")}</Text>
          </View>
        </View>

        <View style={styles.cloudOne} />
        <View style={styles.cloudTwo} />
        <View style={styles.ground} />

        <View style={[styles.runner, { left: runnerX, bottom: groundHeight + runnerY }]}>
          <Text style={styles.runnerText}>G</Text>
          <View style={styles.runnerLegLeft} />
          <View style={styles.runnerLegRight} />
        </View>

        <View style={[styles.obstacle, { left: obstacleX, bottom: groundHeight }]}>
          <View style={styles.cactusArmLeft} />
          <View style={styles.cactusArmRight} />
        </View>

        {phase !== "running" ? (
          <View style={styles.overlay}>
            <Text style={styles.overlayTitle}>{phase === "over" ? "Game over" : "Ready?"}</Text>
            <View style={styles.restart}>
              <RotateCcw color={colors.surface} size={19} />
            </View>
            <Text style={styles.overlayCopy}>{phase === "over" ? "Tap to run again" : "Tap to start"}</Text>
          </View>
        ) : null}
      </Pressable>

      <View style={styles.tipBox}>
        <Text style={styles.tipTitle}>Built into GARDAŞ</Text>
        <Text style={styles.tipCopy}>A quick offline-style runner for the moments between messages.</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.page
  },
  intro: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.sm
  },
  title: {
    color: colors.ink,
    fontSize: 27,
    lineHeight: 34,
    fontWeight: "900"
  },
  copy: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "600"
  },
  board: {
    alignSelf: "center",
    overflow: "hidden",
    borderRadius: radius.lg,
    backgroundColor: "#171B23",
    borderWidth: 1,
    borderColor: "#252B36"
  },
  scoreRow: {
    position: "absolute",
    top: 18,
    left: 18,
    right: 18,
    zIndex: 2,
    flexDirection: "row",
    justifyContent: "space-between"
  },
  scoreLabel: {
    color: "#8F98A7",
    fontSize: 11,
    fontWeight: "900",
    textTransform: "uppercase"
  },
  scoreValue: {
    color: colors.surface,
    fontSize: 20,
    fontWeight: "900"
  },
  bestBox: {
    alignItems: "flex-end"
  },
  cloudOne: {
    position: "absolute",
    top: 86,
    left: 38,
    width: 58,
    height: 18,
    borderRadius: radius.round,
    backgroundColor: "rgba(255,255,255,0.08)"
  },
  cloudTwo: {
    position: "absolute",
    top: 118,
    right: 42,
    width: 76,
    height: 20,
    borderRadius: radius.round,
    backgroundColor: "rgba(255,255,255,0.06)"
  },
  ground: {
    position: "absolute",
    left: 18,
    right: 18,
    bottom: groundHeight,
    height: 2,
    backgroundColor: "#C8CED9"
  },
  runner: {
    position: "absolute",
    width: runnerSize,
    height: runnerSize,
    borderRadius: 10,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center"
  },
  runnerText: {
    color: colors.blue,
    fontSize: 24,
    lineHeight: 28,
    fontWeight: "900"
  },
  runnerLegLeft: {
    position: "absolute",
    left: 8,
    bottom: -8,
    width: 8,
    height: 10,
    borderRadius: 3,
    backgroundColor: colors.surface
  },
  runnerLegRight: {
    position: "absolute",
    right: 8,
    bottom: -8,
    width: 8,
    height: 10,
    borderRadius: 3,
    backgroundColor: colors.surface
  },
  obstacle: {
    position: "absolute",
    width: obstacleWidth,
    height: obstacleHeight,
    borderRadius: 10,
    backgroundColor: colors.success
  },
  cactusArmLeft: {
    position: "absolute",
    left: -9,
    top: 16,
    width: 12,
    height: 8,
    borderRadius: 5,
    backgroundColor: colors.success
  },
  cactusArmRight: {
    position: "absolute",
    right: -9,
    top: 25,
    width: 12,
    height: 8,
    borderRadius: 5,
    backgroundColor: colors.success
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(23, 27, 35, 0.58)",
    gap: spacing.sm
  },
  overlayTitle: {
    color: colors.surface,
    fontSize: 30,
    lineHeight: 36,
    fontWeight: "900"
  },
  restart: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center"
  },
  overlayCopy: {
    color: "#C8CED9",
    fontSize: 14,
    fontWeight: "800"
  },
  tipBox: {
    marginTop: spacing.xl,
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line
  },
  tipTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: "900"
  },
  tipCopy: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
    marginTop: 4
  }
});
