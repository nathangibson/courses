Jekyll::Hooks.register :site, :post_read do |site|
  script_path = File.join(site.source, 'scripts', 'extract_image_locations.rb')
  yaml_path = File.join(site.source, '_data', 'image_locations.yaml')

  # Re-run when the YAML is missing, or when any .xmp sidecar is newer than it
  # (i.e. coordinates were added or changed with exiftool).
  should_extract = !File.exist?(yaml_path)

  unless should_extract
    yaml_mtime = File.mtime(yaml_path)
    Dir.glob(File.join(site.source, '**', '*.xmp')).each do |xmp_file|
      if File.mtime(xmp_file) > yaml_mtime
        should_extract = true
        break
      end
    end
  end

  system("ruby #{script_path}") if should_extract
end
