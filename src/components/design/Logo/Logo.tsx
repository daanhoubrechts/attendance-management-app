import Icons from "@expo/vector-icons/Feather";
import { Colors } from "@style/theme";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";

type Props = {
  style?: StyleProp<ViewStyle>;
};

const Logo = ({ style }: Props) => {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.iconContainer}>
        <Icons name="check-square" size={48} color={Colors.primary["500"]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 16,
    backgroundColor: Colors.primary["50"],
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: Colors.primary["500"],
  },
});

export default Logo;