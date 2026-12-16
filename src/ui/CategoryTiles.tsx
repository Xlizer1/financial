import { StyleSheet, View } from 'react-native';

import { EVERYDAY } from '../domain/entry';
import { Press, Txt } from './parts';
import { useColors } from './theme';

/** The everyday categories, always in the same place so the thumb learns them. Null means "More". */
export function CategoryTiles({ onPick }: { onPick: (category: string | null) => void }) {
  const colors = useColors();
  return (
    <View style={styles.tiles}>
      {[...EVERYDAY, null].map((category) => (
        <Press
          key={category}
          onPress={() => onPick(category)}
          style={[styles.tile, { borderColor: colors.line }]}
        >
          <Txt size={15} bold={category !== null} numberOfLines={1} adjustsFontSizeToFit>
            {category ?? 'More'}
          </Txt>
        </Press>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tile: {
    flexGrow: 1,
    flexBasis: '22%',
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
    borderWidth: 1,
    borderRadius: 4,
  },
});
