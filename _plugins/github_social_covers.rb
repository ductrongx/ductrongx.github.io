require "cgi"
require "net/http"
require "uri"

module GitHubSocialCovers
  CACHE_SECONDS = 300
  IMAGE_HOSTS = %w[opengraph.githubassets.com repository-images.githubusercontent.com].freeze
  @cache = {}

  def self.repository_from(url)
    uri = URI.parse(url.to_s.strip)
    return unless uri.is_a?(URI::HTTPS) && uri.host == "github.com" && uri.port == 443 && !uri.userinfo

    match = uri.path.match(%r{\A/([A-Za-z0-9-]+)/([A-Za-z0-9_.-]+)(?:/|\z)})
    return unless match

    name = match[2].delete_suffix(".git")
    return if name.empty? || %w[. ..].include?(name)

    "#{match[1]}/#{name}"
  rescue URI::InvalidURIError
    nil
  end

  def self.fetch_image(repository)
    uri = URI("https://github.com/#{repository}")
    response = Net::HTTP.start(uri.host, uri.port, use_ssl: true,
                               open_timeout: 2, read_timeout: 2, max_retries: 0) do |http|
      http.get(uri.request_uri)
    end
    return unless response.is_a?(Net::HTTPSuccess)

    tag = response.body[/<meta\b[^>]*\bproperty=["']og:image["'][^>]*>/i]
    source = tag&.[](/\bcontent=["']([^"']+)["']/i, 1)
    return unless source

    image = URI.parse(CGI.unescapeHTML(source))
    return unless image.is_a?(URI::HTTPS) && IMAGE_HOSTS.include?(image.host)

    image.to_s
  rescue URI::InvalidURIError, SocketError, SystemCallError, IOError, Timeout::Error, OpenSSL::SSL::SSLError
    nil
  end

  def self.image_for(repository)
    cached = @cache[repository]
    return cached[:image] if cached && cached[:expires_at] > Time.now

    image = fetch_image(repository) || "https://opengraph.githubassets.com/1/#{repository}"
    @cache[repository] = { image: image, expires_at: Time.now + CACHE_SECONDS }
    image
  end
end

Jekyll::Hooks.register :site, :pre_render do |site|
  site.collections["projects"]&.docs&.each do |project|
    data = project.data
    next if data["published"] == false || !data["cover"].to_s.strip.empty?

    repository = GitHubSocialCovers.repository_from(data["codeurl"]) ||
                 GitHubSocialCovers.repository_from(data["link"])
    data["github_cover"] = GitHubSocialCovers.image_for(repository) if repository
  end
end
