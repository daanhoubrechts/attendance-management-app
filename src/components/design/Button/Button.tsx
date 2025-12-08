import ThemedText from "@design/Typography/ThemedText";
import { BorderRadius, Colors, FontSizes, Shadows, Spacing } from "@style/theme";
import { Href, Link } from "expo-router";
import { Pressable, StyleProp, StyleSheet, TextStyle, View, ViewStyle } from "react-native";

type BaseProps = {
  children: string;
  disabled?: boolean;
};

type HrefProps = BaseProps & {
  href: Href;
  onPress?: never;
  style?: StyleProp<TextStyle>;
};

type PressProps = BaseProps & {
  onPress: () => void;
  href?: never;
  style?: StyleProp<ViewStyle>;
};

const Button = ({ onPress, href, children, style, disabled = false }: HrefProps | PressProps) => {
  const content = (
    <View style={[styles.background, disabled && styles.backgroundDisabled]}>
      <ThemedText style={[styles.text, disabled && styles.textDisabled]}>{children}</ThemedText>
    </View>
  );

  if (href) {
    return (
      <Link href={href} disabled={disabled} style={style}>
        {content}
      </Link>
    );
  }

  return (
    <Pressable
      disabled={disabled}
      accessibilityLabel={children}
      onPress={onPress}
      style={({ pressed }) => [style, pressed && styles.pressed]}
      android_ripple={{ color: Colors.ripple, foreground: true }}
    >
      {content}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  background: {
    backgroundColor: Colors.primary["500"], // Use 500 for better visibility
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full, // Rounded pill shape
    ...Shadows.md, // Add shadow
  },
  backgroundDisabled: {
    backgroundColor: Colors.gray["300"],
    shadowOpacity: 0,
    elevation: 0,
  },
  text: {
    textAlign: "center",
    color: Colors.white,
    fontSize: FontSizes.default,
  },
  textDisabled: {
    opacity: 0.3,
    color: Colors.text,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
});

export default Button;