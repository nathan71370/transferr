<template lang="pug">
  .tile.file-icon
    img(v-if='isImageBlob', :src='blobUrl', alt='')
    b(v-else) {{ label }}
</template>


<script type="text/babel">
  // A small tile showing the file extension; a thumbnail for images picked on this device.
  export default {
    props: ['file'],

    computed: {
      label() {
        const name = this.file.name || this.file.metadata && this.file.metadata.name || '';
        const m = name.match(/\.([a-z0-9]{1,4})$/i);
        if(m) return m[1];
        const type = this.file.type || this.file.metadata && this.file.metadata.type || '';
        const sub = type.split('/')[1] || '';
        return /^[a-z0-9]{1,4}$/i.test(sub) ? sub : '···';
      },
      isImageBlob() {
        if(typeof URL === 'undefined') return false;
        return this.file instanceof File && this.file.type.startsWith('image');
      },
      blobUrl() {
        if(!this.isImageBlob) return;
        return URL.createObjectURL(this.file);
      }
    }
  };
</script>
