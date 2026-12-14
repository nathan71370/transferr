<script>
  // Inline SVG icon, same markup and sizes as vue-awesome (which has no Vue 3 version).
  import { h } from 'vue';
  import icons from './icons.js';

  export default {
    name: 'Icon',
    props: {
      name: { type: String, required: true },
      scale: { type: [Number, String], default: 1 },
      flip: String,
      title: String,
    },
    render() {
      const icon = icons[this.name];
      if (!icon) return null;
      const [width, height, d] = icon;
      const scale = Number(this.scale) > 0 ? Number(this.scale) : 1;
      const ratio = Math.max(width, height) / 16;
      return h('svg', {
        class: ['fa-icon', this.flip && 'fa-flip-' + this.flip],
        style: scale !== 1 ? { fontSize: scale + 'em' } : null,
        role: this.title ? 'img' : null,
        'aria-hidden': this.title ? null : 'true',
        focusable: 'false',
        width: width / ratio * scale,
        height: height / ratio * scale,
        viewBox: `0 0 ${width} ${height}`,
      }, [
        this.title ? h('title', this.title) : null,
        h('g', [h('path', { d })]),
      ]);
    },
  };
</script>
