import { replaceState } from '$app/navigation';

/**
 * A round has its own address (#/blitz), so the browser's and the phone's Back leave the round and not the
 * app, and the round can be linked or reloaded. From the menu an entry is added; from one round to the next
 * it is replaced.
 *
 * `open(id)`: the address names a round that isn't on screen; false if it can't be started from an address.
 * `close()`: the address is the menu's again: leave the round or the result.
 * The page calls `sync(true)` on arriving and `sync()` on every `hashchange`.
 */
export function screenRoute({ open, close }) {
  let shown = '', added = false, closing = false;
  const bare = () => replaceState(location.pathname + location.search, {});
  const shut = () => { closing = true; try { close(); } finally { closing = false; } };
  return {
    enter(id) {
      if (closing || id === shown) return;
      const inside = !!shown;
      shown = id;
      if (inside) location.replace('#/' + id);
      else { added = true; location.hash = '#/' + id; }
    },
    leave() {
      if (closing || !shown) return;
      shown = '';
      // On a reload or a link straight to a round there is no menu to go back to.
      if (added) history.back(); else bare();
      added = false;
    },
    sync(arriving = false) {
      const id = location.hash.replace(/^#\/?/, '');
      if (id === shown) return;
      shown = id;
      added = !!id && !arriving;
      if (!id) shut();
      else if (!open(id)) { shown = ''; added = false; shut(); bare(); }
    },
  };
}
