const path = require("path")
const fs = require("fs")
const _ = require("lodash")
const {
 contentFolderFromFilePath,
 isRootContentSlug,
 publicSlugForContentFolder,
} = require("./src/utils/blogPaths")

// Add schema customization to handle image fields in frontmatter
exports.createSchemaCustomization = ({ actions }) => {
    const { createTypes } = actions
    
    const typeDefs = `
        type MarkdownRemark implements Node {
            frontmatter: MarkdownRemarkFrontmatter
            fields: MarkdownRemarkFields
        }
        
        type MarkdownRemarkFields {
            slug: String
            contentFolder: String
        }
        
        type MarkdownRemarkFrontmatter {
            title: String
            date: Date @dateformat
            tags: [String]
            image: File @fileByRelativePath
            engUrl: String
            gerUrl: String
            showContact: String
            show: String
            pruneLength: Int
            tldr: String
            faq: [MarkdownRemarkFrontmatterFaq]
            audio: File @fileByRelativePath
            audioTiming: File @fileByRelativePath
            pdf: File @fileByRelativePath
        }
        
        type MarkdownRemarkFrontmatterFaq {
            q: String
            a: String
        }
    `
    
    createTypes(typeDefs)
}

exports.createPages = ({ actions, graphql }) => {
    const { createPage, createRedirect } = actions

    return new Promise((resolve, reject) => {
        resolve(
            graphql(`
        {
          posts: allMarkdownRemark(
            filter: { fileAbsolutePath: {regex : "\/content/"} }
            sort: { order: DESC, fields: [frontmatter___date] }
            limit: 1000
          ) {
            edges {
              node {
                fields {
                  slug
                  contentFolder
                }
                frontmatter {
                  title
                  tags
                }
              }
            }
          }
        }
      `).then(result => {
                    if (result.errors) {
                        console.log(result.errors)
                        return reject(result.errors)
                    }

   const posts = result.data.posts.edges;
   const blogTemplate = path.resolve('./src/templates/blog-post.js');
   const tagsTemplate = path.resolve('./src/templates/tag-template.js');

                    //All tags
                    let allTags = []
        // Iterate through each post, putting all found tags into `allTags array`
             _.each(posts, edge => {
            if (_.get(edge, 'node.frontmatter.tags')) {
                 allTags = allTags.concat(edge.node.frontmatter.tags)
             }
          })
            // Eliminate duplicate tags
            allTags = _.uniq(allTags)

            allTags.forEach((tag, index) => {
                createPage({
                 path: `tags/${_.kebabCase(tag)}/`,
                component: tagsTemplate,
                context: {
                    tag,
                    }
                })
                })

            posts.forEach(({ node }, index) => {
                const slug = node.fields.slug
                const folder = node.fields.contentFolder

                createPage({
                path: slug,
                component: blogTemplate,
                context: {
                slug: slug,
                prev: index === 0 ? null : posts[index - 1],
                next: index === posts.length - 1 ? null : posts[index + 1],
                 },
               })

                if (folder && !isRootContentSlug(folder)) {
                    const legacy = `/${folder}/`
                    createRedirect({
                        fromPath: legacy,
                        toPath: slug,
                        isPermanent: true,
                    })
                    createRedirect({
                        fromPath: `/${folder}`,
                        toPath: slug,
                        isPermanent: true,
                    })
                }
             })
            return
        })
        )
    })
}

exports.onCreateNode = ({ node, getNode, actions }) => {
    const { createNodeField } = actions
    if (node.internal.type === `MarkdownRemark`) {
        const folder = contentFolderFromFilePath(node.fileAbsolutePath)
        const slug = publicSlugForContentFolder(folder)

        createNodeField({
            node,
            name: `contentFolder`,
            value: folder,
        })
        createNodeField({
            node,
            name: `slug`,
            value: slug,
        })
    }
}

exports.onPostBuild = async () => {
    const slugs = []
    const contentDir = path.join(__dirname, "content")
    if (!fs.existsSync(contentDir)) return

    for (const entry of fs.readdirSync(contentDir, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue
        const folder = entry.name
        if (isRootContentSlug(folder)) continue
        const indexMd = path.join(contentDir, folder, "index.md")
        if (!fs.existsSync(indexMd)) continue
        slugs.push(folder)
    }
    slugs.sort()

    const outPath = path.join(__dirname, "infra", "lib", "blog-redirect-slugs.json")
    fs.writeFileSync(outPath, `${JSON.stringify(slugs, null, 2)}\n`, "utf8")
}